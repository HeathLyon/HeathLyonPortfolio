"""THE LAST SQUARE -- browser-ready Pygame siege prototype.

Read settings.py to tune the game, story.py to write dialogue, and siege.py
to see how the square and triangle objects behave. No image assets required.
"""

import asyncio
import math
from pathlib import Path
import pygame
import settings as C
import story
from siege import Vec, World
from scores import ScoreStore, clean_name, make_payload

BG = (17, 24, 29)
PANEL = (24, 34, 40)
INK = (227, 231, 218)
MUTED = (140, 160, 160)
TEAL = (102, 221, 200)
GOLD = (232, 195, 119)
RED = (227, 105, 87)


def triangle_points(pos, angle, radius, bow=0):
    forward = Vec(math.cos(angle), math.sin(angle))
    side = Vec(-forward.y, forward.x)
    return [pos+forward*radius*(1-.4*bow),
            pos-forward*radius*.65+side*radius*.72,
            pos-forward*radius*.65-side*radius*.72]


class Music:
    def __init__(self):
        self.track = None
        self.muted = False

    def play(self, name):
        if self.track == name:
            return
        self.track = name
        if not pygame.mixer.get_init():
            return
        path = Path(__file__).parent/C.MUSIC[name]
        pygame.mixer.music.fadeout(600)
        if not path.exists():
            return
        try:
            pygame.mixer.music.load(str(path))
            pygame.mixer.music.set_volume(0 if self.muted else C.MUSIC_VOLUME)
            pygame.mixer.music.play(-1, fade_ms=700)
        except pygame.error:
            pass

    def toggle(self):
        self.muted = not self.muted
        if pygame.mixer.get_init():
            pygame.mixer.music.set_volume(0 if self.muted else C.MUSIC_VOLUME)


class App:
    def __init__(self, screen):
        self.screen = screen
        self.fonts = {size:pygame.font.Font(None,size) for size in (18,20,22,24,28,32,40,50,72)}
        self.text_cache = {}
        self.store = ScoreStore()
        self.name = self.store.last_name
        self.state = "name"
        self.world = None
        self.paused, self.suppress_fire = False, False
        self.running = True
        self.music = Music()
        self.anim = 0
        self.save_task = None
        self.payload = None
        self.end_time = self.end_chars = self.end_wait = 0.0
        self.end_index = 0
        self.end_done = False
        self.end_lines = []
        pygame.key.start_text_input()

    def text(self, value, pos, size=24, color=INK, center=False):
        value = str(value)
        key = (value,size,color)
        if key not in self.text_cache:
            if len(self.text_cache) > 700:
                self.text_cache.clear()
            self.text_cache[key] = self.fonts[size].render(value,True,color)
        image = self.text_cache[key]
        rect = image.get_rect(center=pos) if center else image.get_rect(topleft=pos)
        self.screen.blit(image,rect)
        return rect

    def wrapped(self, text, rect, size=24, color=INK, centered=False):
        words, lines, line = text.split(), [], ""
        for word in words:
            proposed = (line+" "+word).strip()
            if self.fonts[size].size(proposed)[0] > rect.width and line:
                lines.append(line)
                line = word
            else:
                line = proposed
        if line:
            lines.append(line)
        for i,line in enumerate(lines):
            y = rect.y+i*(size+5)
            self.text(line,(rect.centerx,y+size//2) if centered else (rect.x,y),size,color,centered)

    def chip(self, index):
        return pygame.Rect(18+index*147,50,140,33)

    def battery_button(self):
        return pygame.Rect(C.WIDTH-240,50,222,33)

    def start(self):
        self.name = clean_name(self.name).strip()
        if not self.name:
            return
        self.world = World()
        self.state, self.paused, self.suppress_fire = "play", False, True
        self.payload = None
        pygame.key.stop_text_input()
        pygame.mouse.set_visible(False)
        self.music.play("siege")

    def die(self):
        if self.state != "play":
            return
        self.state = "ending"
        self.payload = make_payload(self.name,self.world)
        self.save_task = asyncio.create_task(self.store.finish(self.payload))
        self.end_time = self.end_chars = self.end_wait = 0.0
        self.end_index, self.end_done = 0, False
        lines = story.HONOR_LINES if self.payload["ending"] == "honor" else story.DEATH_LINES
        self.end_lines = [line.replace("{name}",self.name).replace("{seconds}",str(self.payload["seconds"])) for line in lines]
        if not self.end_lines:
            self.end_lines = ["The town remembers."]
        pygame.mouse.set_visible(True)
        self.music.play("honor" if self.payload["ending"] == "honor" else "death")

    def busy(self):
        return self.save_task is not None and not self.save_task.done()

    def event(self, event):
        if event.type == pygame.QUIT:
            self.running = False
            return
        if event.type == pygame.KEYDOWN and event.key == pygame.K_m and self.state != "name":
            self.music.toggle()
        if self.state == "name":
            if event.type == pygame.TEXTINPUT:
                self.name = clean_name(self.name+event.text)
            elif event.type == pygame.KEYDOWN:
                if event.key == pygame.K_BACKSPACE:
                    self.name = self.name[:-1]
                elif event.key in (pygame.K_RETURN,pygame.K_KP_ENTER):
                    self.start()
                elif event.key == pygame.K_ESCAPE:
                    self.running = False
            elif event.type == pygame.MOUSEBUTTONDOWN and event.button == 1 and pygame.Rect(58,424,470,52).collidepoint(event.pos):
                self.start()
            return

        if self.state == "play":
            if event.type == pygame.KEYDOWN:
                if event.key in (pygame.K_ESCAPE,pygame.K_p):
                    self.paused = not self.paused
                    self.suppress_fire = True
                    pygame.mouse.set_visible(self.paused)
                elif not self.paused:
                    if event.key == pygame.K_e:
                        self.world.toggle_battery()
                    elif C.DEV_TOOLS and event.key == pygame.K_F7:
                        self.world.score += 500
                    elif C.DEV_TOOLS and event.key == pygame.K_F8:
                        self.world.hurt_actor(self.world.player,99999)
                    elif C.DEV_TOOLS and event.key == pygame.K_F9:
                        self.world.battery_ammo = C.DEFENSE_AMMO
            if event.type == pygame.MOUSEBUTTONUP and event.button == 1:
                self.suppress_fire = False
            if event.type == pygame.MOUSEBUTTONDOWN and event.button == 1 and not self.paused:
                self.suppress_fire = False
                for i in range(4):
                    if self.chip(i).collidepoint(event.pos):
                        self.world.toggle_ally(i)
                        self.suppress_fire = True
                        return
                if self.battery_button().collidepoint(event.pos):
                    self.world.toggle_battery()
                    self.suppress_fire = True
                    return
                mouse_world = Vec(event.pos)+self.world.camera()
                for ally in self.world.elites:
                    if ally.hp > 0 and ally.pos.distance_squared_to(mouse_world) <= 24**2:
                        self.world.toggle_ally(ally.index)
                        self.suppress_fire = True
                        return
        elif self.state == "ending" and event.type == pygame.KEYDOWN:
            if event.key == pygame.K_SPACE and not self.end_done:
                self.end_chars = len(self.end_lines[self.end_index])
            elif event.key in (pygame.K_RETURN,pygame.K_KP_ENTER) and self.end_done:
                self.state = "scores"
        elif self.state == "scores" and event.type == pygame.KEYDOWN:
            if event.key in (pygame.K_RETURN,pygame.K_KP_ENTER) and not self.busy():
                self.state = "name"
                pygame.key.start_text_input()
            elif event.key == pygame.K_r and not self.busy():
                self.save_task = asyncio.create_task(self.store.retry())

    def update(self, dt, movement=None, mouse=None, firing=None):
        self.anim += dt
        if self.state == "play" and not self.paused:
            if movement is None:
                keys = pygame.key.get_pressed()
                movement = Vec(int(keys[pygame.K_d] or keys[pygame.K_RIGHT])-int(keys[pygame.K_a] or keys[pygame.K_LEFT]),
                               int(keys[pygame.K_s] or keys[pygame.K_DOWN])-int(keys[pygame.K_w] or keys[pygame.K_UP]))
            mouse = pygame.mouse.get_pos() if mouse is None else mouse
            firing = pygame.mouse.get_pressed()[0] if firing is None else firing
            minimap = pygame.Rect(C.WIDTH-180,C.HEIGHT-145,165,125)
            can_shoot = not self.suppress_fire and mouse[1] > 90 and not minimap.collidepoint(mouse)
            self.world.update(dt,movement,mouse,firing and can_shoot)
            if self.world.player.hp <= 0:
                self.die()
        elif self.state == "ending":
            self.end_time += dt
            if self.end_time > 2.5 and not self.end_done:
                self.end_chars = min(len(self.end_lines[self.end_index]),self.end_chars+dt*22)
                if self.end_chars >= len(self.end_lines[self.end_index]):
                    self.end_wait += dt
                    if self.end_wait >= 2:
                        if self.end_index < len(self.end_lines)-1:
                            self.end_index += 1
                            self.end_chars = self.end_wait = 0
                        else:
                            self.end_done = True

    def healthbar(self, pos, fraction, width, color=TEAL):
        x,y = int(pos[0]),int(pos[1])
        pygame.draw.rect(self.screen,(39,48,52),(x,y,width,4))
        pygame.draw.rect(self.screen,color,(x,y,int(width*max(0,min(1,fraction))),4))

    def draw_name(self):
        self.screen.fill(BG)
        for x in range(0,C.WIDTH,40):
            pygame.draw.line(self.screen,(24,34,39),(x,0),(x,C.HEIGHT))
        for y in range(0,C.HEIGHT,40):
            pygame.draw.line(self.screen,(24,34,39),(0,y),(C.WIDTH,y))
        self.text("HEATH FPV / A GEOMETRIC LAST STAND",(60,57),20,TEAL)
        self.text("THE LAST",(55,106),72,INK)
        self.text("SQUARE",(55,168),72,GOLD)
        self.wrapped("A town will fall. Four corners will hold. How long will they remember you?",pygame.Rect(60,256,485,65),28,MUTED)
        self.text("YOUR NAME",(60,325),20,TEAL)
        pygame.draw.rect(self.screen,PANEL,(58,353,470,54))
        pygame.draw.rect(self.screen,(71,116,116),(58,353,470,54),1)
        cursor = "|" if int(self.anim*2)%2 == 0 else ""
        self.text(self.name+cursor,(74,369),28)
        pygame.draw.rect(self.screen,TEAL if self.name.strip() else (62,83,83),(58,424,470,52))
        self.text("ENTER THE TOWN  /  ENTER",(293,450),24,BG,True)
        self.text("16 characters max. Backspace edits your name.",(60,490),20,MUTED)
        self.text("FIELD INSTRUCTIONS",(620,110),22,GOLD)
        controls = [("WASD / ARROWS","Move through the town"),("MOUSE + HOLD LEFT","Aim and shoot"),("CLICK AN ELITE","Toggle follow / hold"),("E AT THE CONSOLE","Toggle limited-ammo defense"),("P / ESC","Pause"),("M","Mute music")]
        for i,(key,description) in enumerate(controls):
            y = 158+i*54
            self.text(key,(620,y),20,TEAL)
            self.text(description,(620,y+22),20,INK)
        self.text("Squares are your people. Triangles are the siege.",(60,577),22,INK)
        mode = "Shared town record configured" if C.GOOGLE_SCRIPT_URL else "Local high scores / Google Sheets ready to connect"
        self.text(mode,(60,614),20,MUTED)
        self.text("DEV MODE - ONLINE SCORES DISABLED" if C.DEV_TOOLS else "A shape-only prototype. Story and balance are editable.",(60,647),18,GOLD if C.DEV_TOOLS else MUTED)

    def draw_world(self):
        world = self.world
        cam = world.camera()
        self.screen.fill((21,29,33))
        # The moving grid makes camera motion and world scale easy to read.
        for x in range(-int(cam.x)%80,C.WIDTH,80):
            pygame.draw.line(self.screen,(29,39,42),(x,0),(x,C.HEIGHT))
        for y in range(-int(cam.y)%80,C.HEIGHT,80):
            pygame.draw.line(self.screen,(29,39,42),(0,y),(C.WIDTH,y))
        for rect in (pygame.Rect(1050,250,100,1300),pygame.Rect(260,855,1700,90)):
            pygame.draw.rect(self.screen,(31,40,42),rect.move(-int(cam.x),-int(cam.y)))
        viewport = pygame.Rect(-50,40,C.WIDTH+100,C.HEIGHT)
        for building in world.buildings:
            rect = building.rect.move(-int(cam.x),-int(cam.y))
            if not viewport.colliderect(rect):
                continue
            if not building.solid:
                pygame.draw.rect(self.screen,(53,46,40),rect,2)
                pygame.draw.line(self.screen,(76,59,47),rect.topleft,rect.bottomright,3)
                pygame.draw.line(self.screen,(76,59,47),rect.topright,rect.bottomleft,3)
                continue
            pygame.draw.rect(self.screen,(12,19,22),rect.move(5,6))
            color = (67,65,54) if building.kind == "wall" else (46,64,65)
            if building.burning:
                color = (105+int(math.sin(self.anim*6)*12),62,41)
            pygame.draw.rect(self.screen,color,rect)
            pygame.draw.rect(self.screen,(129,148,133) if building.kind == "house" else (113,110,86),rect,2)
            if building.kind == "house":
                pygame.draw.rect(self.screen,(79,101,95),rect.inflate(-22,-22),1)
                pygame.draw.rect(self.screen,(24,36,36),(rect.centerx-9,rect.bottom-15,18,15))
                self.text(building.name,(rect.centerx,rect.y-13),18,MUTED,True)
                if building.hp < building.max_hp:
                    self.healthbar((rect.x,rect.bottom+5),building.hp/building.max_hp,rect.width,GOLD)
        for pos,kind,radius in world.corpses:
            p = pos-cam
            pygame.draw.rect(self.screen,(59,70,69),(int(p.x-radius),int(p.y-radius),radius*2,radius*2),2)
            pygame.draw.line(self.screen,(91,98,86),p-Vec(5,5),p+Vec(5,5),1)
        for node in C.DEFENSE_NODES:
            pos = Vec(node)-cam
            color = TEAL if world.battery_on else (94,113,108)
            pygame.draw.rect(self.screen,(32,49,48),(int(pos.x)-13,int(pos.y)-13,26,26))
            pygame.draw.rect(self.screen,color,(int(pos.x)-13,int(pos.y)-13,26,26),2)
            pygame.draw.rect(self.screen,color,(int(pos.x)-3,int(pos.y)-19,6,23))
        console = Vec(C.DEFENSE_CONSOLE)-cam
        pygame.draw.rect(self.screen,(58,79,69),(int(console.x)-22,int(console.y)-22,44,44))
        pygame.draw.rect(self.screen,TEAL if world.battery_on else GOLD,(int(console.x)-22,int(console.y)-22,44,44),2)
        self.text("BATTERY",(console.x,console.y+34),18,GOLD,True)
        if world.player.pos.distance_to(C.DEFENSE_CONSOLE) < C.DEFENSE_INTERACT_RANGE:
            self.text("[E]",(console.x,console.y-37),20,TEAL,True)
        for shot in world.projectiles:
            pos = shot.pos-cam
            color = RED if shot.team == "enemy" else GOLD if shot.team == "battery" else (175,235,211)
            tail = shot.velocity.normalize()*8 if shot.velocity.length_squared() else Vec()
            pygame.draw.line(self.screen,color,pos-tail,pos,3 if shot.team == "battery" else 2)
        for enemy in world.enemies:
            pos = enemy.pos-cam
            if not viewport.collidepoint(pos):
                continue
            color = INK if enemy.hit_flash > 0 else enemy.data["color"]
            angle = math.atan2(enemy.aim.y,enemy.aim.x)
            points = triangle_points(pos,angle,enemy.radius)
            pygame.draw.polygon(self.screen,color,points)
            if enemy.enemy_type in ("brute","archer"):
                pygame.draw.polygon(self.screen,(35,27,34),triangle_points(pos,angle,enemy.radius*.58),2)
            if enemy.hp < enemy.max_hp:
                self.healthbar((pos.x-enemy.radius,pos.y-enemy.radius-8),enemy.hp/enemy.max_hp,enemy.radius*2,RED)
        for actor in world.regulars+world.elites+[world.player]:
            if actor.hp <= 0:
                continue
            pos = actor.pos-cam
            if not viewport.collidepoint(pos):
                continue
            color = C.ELITE_COLORS[actor.index] if actor.kind == "elite" else (200,193,163) if actor.kind == "regular" else INK
            r = actor.radius
            rect = pygame.Rect(int(pos.x)-r,int(pos.y)-r,r*2,r*2)
            if actor.kind == "elite" and not actor.follow:
                pygame.draw.rect(self.screen,color,rect.inflate(15,15),1)
            pygame.draw.rect(self.screen,(12,20,23),rect.move(3,3))
            pygame.draw.rect(self.screen,INK if actor.hit_flash > 0 else color,rect)
            pygame.draw.rect(self.screen,BG,rect.inflate(-8,-8),1)
            pygame.draw.line(self.screen,color,pos,pos+actor.aim*(r+11),4)
            self.healthbar((pos.x-r,pos.y+r+6),actor.hp/actor.max_hp,r*2,color)
            if actor.kind == "elite":
                self.text(actor.name,(pos.x,pos.y-r-12),18,color,True)
            if actor.bubble_time > 0:
                text_rect = self.fonts[20].render(actor.bubble,True,INK).get_rect(midbottom=(int(pos.x),int(pos.y)-r-20))
                pygame.draw.rect(self.screen,(12,20,24),text_rect.inflate(10,5))
                self.text(actor.bubble,text_rect.topleft,20,INK)
        for pos,velocity,remaining,color in world.particles:
            p = pos-cam
            pygame.draw.rect(self.screen,color,(int(p.x),int(p.y),3,3))

    def draw_hud(self):
        world = self.world
        pygame.draw.rect(self.screen,(14,23,28),(0,0,C.WIDTH,94))
        self.text(self.name.upper(),(18,12),24,INK)
        self.healthbar((185,23),world.player.hp/world.player.max_hp,120,TEAL)
        self.text(f"{int(world.player.hp)}",(313,13),20,TEAL)
        self.text(f"SCORE {int(world.score):,}",(390,12),24,GOLD)
        self.text(f"HOUSES {world.houses_alive}/{len(world.houses)}",(620,13),20,INK)
        self.text(f"{int(world.elapsed)//60:02}:{int(world.elapsed)%60:02}",(C.WIDTH-73,12),24,TEAL)
        for i,ally in enumerate(world.elites):
            rect = self.chip(i)
            color = C.ELITE_COLORS[i] if ally.hp > 0 else (83,91,91)
            pygame.draw.rect(self.screen,(27,40,45),rect)
            pygame.draw.rect(self.screen,color,rect,1)
            status = "FOLLOW" if ally.follow else "HOLD"
            self.text(ally.name.upper()+" / "+(status if ally.hp > 0 else "LOST"),(rect.x+7,rect.y+6),18,color)
            if ally.hp > 0:
                self.healthbar((rect.x+1,rect.bottom-4),ally.hp/ally.max_hp,rect.width-2,color)
        button = self.battery_button()
        pygame.draw.rect(self.screen,(37,46,43),button)
        pygame.draw.rect(self.screen,TEAL if world.battery_on else GOLD,button,1)
        mode = "ON" if world.battery_on else "OFF"
        self.text(f"[E] BATTERY {mode}  /  {world.battery_ammo}",(button.x+9,button.y+7),18,GOLD)
        if world.elapsed >= C.TOWN_COLLAPSE_AT:
            self.text("THE TOWN IS BURNING",(C.WIDTH//2,111),20,RED,True)
        else:
            self.text(C.SPAWN_STAGES[world.stage_index]["name"],(C.WIDTH//2,111),18,MUTED,True)
        if world.toast_time > 0:
            self.text(world.toast,(C.WIDTH//2,144),22,GOLD,True)
        current = world.dialogue.current
        if current:
            speaker,line = current
            box = pygame.Rect(18,C.HEIGHT-103,C.WIDTH-220,84)
            pygame.draw.rect(self.screen,(14,23,28),box)
            pygame.draw.line(self.screen,TEAL,box.topleft,box.topright,2)
            self.text(self.name if speaker == "You" else speaker,(box.x+14,box.y+9),20,TEAL)
            self.wrapped(line,pygame.Rect(box.x+14,box.y+32,box.width-28,48),22,INK)
        else:
            self.text("Click elites: hold / follow  |  E at console: battery  |  P: pause",(18,C.HEIGHT-42),18,MUTED)
        self.draw_minimap()
        if C.DEV_TOOLS:
            self.text("DEV - ONLINE SCORES DISABLED",(18,104),18,GOLD)

    def draw_minimap(self):
        rect = pygame.Rect(C.WIDTH-180,C.HEIGHT-145,165,125)
        pygame.draw.rect(self.screen,(13,22,27),rect)
        pygame.draw.rect(self.screen,(65,89,89),rect,1)
        def point(pos):
            return (int(rect.x+5+pos.x/C.WORLD_WIDTH*(rect.width-10)),int(rect.y+5+pos.y/C.WORLD_HEIGHT*(rect.height-10)))
        for house in self.world.houses:
            p = point(house.pos)
            pygame.draw.rect(self.screen,(102,135,118) if house.hp > 0 else (77,59,48),(p[0]-2,p[1]-2,5,5))
        for enemy in self.world.enemies:
            pygame.draw.rect(self.screen,RED,(*point(enemy.pos),2,2))
        for ally in self.world.elites:
            if ally.hp > 0:
                pygame.draw.rect(self.screen,TEAL,(*point(ally.pos),3,3))
        p = point(self.world.player.pos)
        pygame.draw.rect(self.screen,INK,(p[0]-2,p[1]-2,5,5))
        self.text("TOWN PLAN",(rect.x+6,rect.y-18),18,MUTED)

    def draw_ending(self):
        self.screen.fill((12,18,23))
        honor = self.payload["ending"] == "honor"
        center = Vec(C.WIDTH/2,280)
        # A symbolic view after the fall: ruined blocks and the last defender.
        for i,(x,y,size) in enumerate([(90,130,100),(760,120,120),(150,370,75),(790,370,85)]):
            rect = pygame.Rect(x,y,size,size)
            pygame.draw.rect(self.screen,(50,52,48),rect,2)
            pygame.draw.line(self.screen,(71,66,54),rect.topleft,rect.bottomright,2)
        pygame.draw.line(self.screen,(47,54,53),(0,325),(C.WIDTH,325),1)
        pygame.draw.rect(self.screen,(184,186,165),(int(center.x)-13,int(center.y)-13,26,26),2)
        pygame.draw.line(self.screen,(184,186,165),center-Vec(7,7),center+Vec(7,7),2)
        for i in range(4):
            pos = center+Vec((-82,-34,34,82)[i],48+abs(i-1.5)*10)
            pygame.draw.rect(self.screen,(70,94,91),(int(pos.x)-7,int(pos.y)-7,14,14),1)
        if honor:
            approach = max(0,1-self.end_time/3)
            bow = min(1,max(0,(self.end_time-2)/2))
            for i in range(18):
                angle = i/18*math.tau
                pos = center+Vec(math.cos(angle)*(205+approach*190),math.sin(angle)*(125+approach*100))
                pygame.draw.polygon(self.screen,(192,145,99),triangle_points(pos,angle+math.pi,15,bow),2)
            heading = "THE ADVANCE STOPS"
        else:
            for i in range(12):
                x = (i*104+self.end_time*22)%(C.WIDTH+160)-80
                pos = Vec(x,190+(i%3)*65)
                if pos.distance_to(center) < 70:
                    pos.y -= 95
                pygame.draw.polygon(self.screen,(122,79,66),triangle_points(pos,.1,15),2)
            heading = "A CORNER LEFT UNGUARDED"
        pygame.draw.rect(self.screen,(12,18,23),(0,0,C.WIDTH,88))
        self.text(heading,(C.WIDTH//2,60),24,GOLD if honor else MUTED,True)
        if self.end_time > 2.5:
            line = self.end_lines[self.end_index][:int(self.end_chars)]
            self.wrapped(line,pygame.Rect(110,455,C.WIDTH-220,100),32,INK,True)
        self.text(f"{self.name}  /  {self.payload['score']:,} POINTS",(C.WIDTH//2,596),22,GOLD,True)
        prompt = "ENTER / THE TOWN RECORD" if self.end_done else "SPACE / REVEAL THIS LINE"
        self.text(prompt,(C.WIDTH//2,650),18,MUTED,True)

    def draw_scores(self):
        self.screen.fill(BG)
        self.text("THE TOWN RECORD",(55,45),50,INK)
        self.text("SHARED RECORD" if self.store.shared else "THIS DEVICE",(58,103),20,TEAL)
        pygame.draw.line(self.screen,(59,80,79),(55,137),(C.WIDTH-55,137))
        self.text(self.name,(60,174),40,GOLD)
        self.text(f"{self.payload['score']:,} POINTS",(60,224),32,INK)
        summary = [("Time held",f"{self.payload['seconds']//60:02}:{self.payload['seconds']%60:02}"),
                   ("Triangles stopped",str(self.payload["kills"])),
                   ("People rescued",str(self.world.rescues)),
                   ("Elite survivors at your fall",f"{self.world.elites_alive}/4"),
                   ("Ending","THEIR RESPECT" if self.payload["ending"] == "honor" else "THE FALL")]
        for i,(label,value) in enumerate(summary):
            self.text(label,(60,290+i*39),20,MUTED)
            self.text(value,(330,290+i*39),20,INK)
        self.text("TOP TEN / BEST PER NAME",(565,166),20,TEAL)
        for i,row in enumerate(self.store.rows):
            y = 209+i*30
            self.text(f"{i+1:02}  {row['name']}",(565,y),22,INK)
            self.text(f"{row['score']:,}",(875,y),22,GOLD)
        if not self.store.rows:
            self.text("No records yet.",(565,211),22,MUTED)
        status = "Recording this stand..." if self.busy() else self.store.message
        self.wrapped(status,pygame.Rect(60,552,C.WIDTH-120,55),22,MUTED)
        prompt = "Please wait for the record to finish." if self.busy() else "ENTER / ANOTHER STAND       R / RETRY ONLINE RECORD"
        self.text(prompt,(60,626),20,TEAL)

    def draw(self):
        if self.state == "name":
            self.draw_name()
        elif self.state == "play":
            self.draw_world()
            self.draw_hud()
            if self.paused:
                shade = pygame.Surface((C.WIDTH,C.HEIGHT),pygame.SRCALPHA)
                shade.fill((0,0,0,185))
                self.screen.blit(shade,(0,0))
                self.text("HOLD YOUR BREATH",(C.WIDTH//2,C.HEIGHT//2-20),50,INK,True)
                self.text("P / ESC TO RETURN",(C.WIDTH//2,C.HEIGHT//2+35),22,TEAL,True)
            else:
                mouse = Vec(pygame.mouse.get_pos())
                if mouse.y > 94:
                    pygame.draw.circle(self.screen,INK,mouse,7,1)
                    for direction in (Vec(1,0),Vec(-1,0),Vec(0,1),Vec(0,-1)):
                        pygame.draw.line(self.screen,INK,mouse+direction*10,mouse+direction*15,1)
        elif self.state == "ending":
            self.draw_ending()
        else:
            self.draw_scores()


async def main():
    pygame.init()
    screen = pygame.display.set_mode((C.WIDTH,C.HEIGHT))
    pygame.display.set_caption("HeathFPV / "+C.TITLE)
    clock = pygame.time.Clock()
    app = App(screen)
    try:
        while app.running:
            dt = min(clock.tick(C.FPS)/1000,.05)
            for event in pygame.event.get():
                app.event(event)
            app.update(dt)
            app.draw()
            pygame.display.flip()
            await asyncio.sleep(0)
    finally:
        if app.busy():
            app.save_task.cancel()
        pygame.mouse.set_visible(True)
        pygame.quit()


if __name__ == "__main__":
    asyncio.run(main())
