"""Simulation: square objects, pathfinding, automatic defenders and spawning."""

import heapq
import math
import random
import pygame
import settings as C
import story

Vec = pygame.Vector2


class Building:
    def __init__(self, data):
        self.kind = data["kind"]
        self.name = data.get("name", "")
        self.rect = pygame.Rect(data["x"], data["y"], data["size"], data["size"])
        self.max_hp = data.get("hp", 1)
        self.hp = float(self.max_hp)
        self.burning = False

    @property
    def solid(self):
        return self.kind == "wall" or self.hp > 0

    @property
    def pos(self):
        return Vec(self.rect.center)

    def edge(self, point):
        return Vec(max(self.rect.left, min(self.rect.right, point.x)),
                   max(self.rect.top, min(self.rect.bottom, point.y)))


class Body:
    def __init__(self, pos, kind, name="", index=0):
        self.pos = Vec(pos)
        self.kind, self.name, self.index = kind, name, index
        self.radius = 13 if kind == "player" else 11 if kind == "elite" else 9
        self.max_hp = C.PLAYER_HEALTH if kind == "player" else C.ELITE_HEALTH if kind == "elite" else C.REGULAR_HEALTH
        self.hp = float(self.max_hp)
        self.speed = C.PLAYER_SPEED if kind == "player" else C.ELITE_SPEED if kind == "elite" else C.REGULAR_SPEED
        self.follow = kind == "elite"
        self.hold = Vec(pos)
        self.aim = Vec(0, -1)
        self.fire_timer = 0.0
        self.hit_flash = 0.0
        self.bubble = ""
        self.bubble_time = 0.0
        self.speech_cooldown = 0.0
        self.threatened_until = 0.0
        self.rescued = False
        self.path = []
        self.path_timer = 0.0
        self.path_goal = Vec(-999, -999)
        self.path_generation = -1

    @property
    def rect(self):
        r = self.radius
        return pygame.Rect(round(self.pos.x - r), round(self.pos.y - r), r * 2, r * 2)

    def say(self, text, duration=2.4):
        self.bubble, self.bubble_time = text, duration


class Enemy(Body):
    def __init__(self, pos, enemy_type, pressure=1):
        super().__init__(pos, "enemy")
        self.enemy_type = enemy_type
        self.data = C.ENEMY_TYPES[enemy_type]
        self.max_hp = self.data["hp"] * pressure
        self.hp = float(self.max_hp)
        self.speed = self.data["speed"] * min(1.7, 1 + (pressure - 1) * 0.2)
        self.damage = self.data["damage"] * pressure
        self.radius = self.data["size"]
        self.dead = False
        self.target = None
        self.target_timer = 0.0


class Projectile:
    def __init__(self, pos, direction, team, damage, speed, source=None):
        self.pos = Vec(pos)
        self.velocity = Vec(direction) * speed
        self.team, self.damage, self.source = team, damage, source
        self.remaining = 2.0
        self.dead = False


class Navigation:
    """A small A* grid. Rebuilt when houses become walkable ruins."""
    TILE = 40

    def __init__(self, buildings):
        self.columns = math.ceil(C.WORLD_WIDTH / self.TILE)
        self.rows = math.ceil(C.WORLD_HEIGHT / self.TILE)
        self.generation = 0
        self.rebuild(buildings)

    def rebuild(self, buildings):
        self.generation += 1
        obstacles = [b.rect.inflate(36, 36) for b in buildings if b.solid]
        self.blocked = {(x, y) for x in range(self.columns) for y in range(self.rows)
                        if any(r.collidepoint(self.point((x, y))) for r in obstacles)}

    def point(self, cell):
        return Vec((cell[0] + .5) * self.TILE, (cell[1] + .5) * self.TILE)

    def cell(self, pos):
        return (max(0, min(self.columns - 1, int(pos.x // self.TILE))),
                max(0, min(self.rows - 1, int(pos.y // self.TILE))))

    def free(self, cell):
        x, y = cell
        return 0 <= x < self.columns and 0 <= y < self.rows and cell not in self.blocked

    def nearest_free(self, cell):
        if self.free(cell):
            return cell
        for radius in range(1, 9):
            candidates = [(cell[0] + x, cell[1] + y)
                          for x in range(-radius, radius + 1)
                          for y in range(-radius, radius + 1)
                          if max(abs(x), abs(y)) == radius]
            for candidate in candidates:
                if self.free(candidate):
                    return candidate
        return None

    def route(self, start, goal):
        start = self.nearest_free(self.cell(start))
        goal = self.nearest_free(self.cell(goal))
        if start is None or goal is None:
            return []
        frontier, came_from, costs = [(0, start)], {start: None}, {start: 0}
        while frontier:
            _, current = heapq.heappop(frontier)
            if current == goal:
                cells = []
                while current != start:
                    cells.append(current)
                    current = came_from[current]
                return [self.point(cell) for cell in reversed(cells)]
            x, y = current
            for neighbor in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
                if not self.free(neighbor):
                    continue
                cost = costs[current] + 1
                if cost < costs.get(neighbor, 999999):
                    costs[neighbor] = cost
                    priority = cost + abs(neighbor[0]-goal[0]) + abs(neighbor[1]-goal[1])
                    heapq.heappush(frontier, (priority, neighbor))
                    came_from[neighbor] = current
        return []


class World:
    def __init__(self, seed=None):
        self.rng = random.Random(seed)
        self.buildings = [Building(data) for data in C.MAP_OBJECTS]
        self.nav = Navigation(self.buildings)
        self.player = Body(C.PLAYER_START, "player", "You")
        self.elites = [Body(Vec(C.PLAYER_START)+Vec(offset), "elite", name, i)
                       for i, (name, offset) in enumerate(zip(C.ELITE_NAMES, C.FOLLOW_OFFSETS))]
        self.regulars = [Body(pos, "regular") for pos in C.REGULAR_STARTS]
        self.enemies, self.projectiles, self.particles, self.corpses = [], [], [], []
        self.dialogue = story.Dialogue()
        self.dialogue.add("intro", story.INTRO)
        self.elapsed, self.score, self.kills, self.rescues = 0.0, 0.0, 0, 0
        self.stage_index = 0
        self.next_spawn = C.SPAWN_STAGES[0]["every"]
        self.next_house_bonus = C.HOUSE_BONUS_INTERVAL
        self.next_burn = C.TOWN_COLLAPSE_AT
        self.battery_ammo, self.battery_on, self.battery_timer = C.DEFENSE_AMMO, False, 0.0
        self.toast, self.toast_time = "", 0.0
        self.shake = 0.0

    @property
    def houses(self):
        return [b for b in self.buildings if b.kind == "house"]

    @property
    def houses_alive(self):
        return sum(b.hp > 0 for b in self.houses)

    @property
    def elites_alive(self):
        return sum(e.hp > 0 for e in self.elites)

    def defenders(self):
        return [a for a in [self.player] + self.elites + self.regulars if a.hp > 0]

    def camera(self, size=(C.WIDTH, C.HEIGHT)):
        return Vec(max(0, min(C.WORLD_WIDTH-size[0], self.player.pos.x-size[0]/2)),
                   max(0, min(C.WORLD_HEIGHT-size[1], self.player.pos.y-size[1]/2-25)))

    def notice(self, text):
        self.toast, self.toast_time = text, 2.5

    def toggle_ally(self, index):
        ally = self.elites[index]
        if ally.hp <= 0:
            self.notice(f"{ally.name} is gone.")
            return
        ally.follow = not ally.follow
        ally.hold = Vec(ally.pos)
        ally.path_timer = 0
        ally.say("With you." if ally.follow else "Holding here.")

    def toggle_battery(self):
        if self.player.pos.distance_to(C.DEFENSE_CONSOLE) > C.DEFENSE_INTERACT_RANGE:
            self.notice("Get closer to the square battery console in the plaza.")
            return
        if self.battery_ammo <= 0:
            self.notice("Town battery empty. No ammunition remains.")
            return
        self.battery_on = not self.battery_on
        if self.battery_on:
            self.dialogue.add("battery_on", story.EVENT_DIALOGUE["battery_on"])
        self.notice("Town battery ONLINE" if self.battery_on else "Town battery STANDBY")

    def line_clear(self, start, end, padding=0):
        a, b = (int(start.x), int(start.y)), (int(end.x), int(end.y))
        return not any(building.rect.inflate(padding*2, padding*2).clipline(a, b)
                       for building in self.buildings if building.solid)

    def move(self, actor, direction, dt):
        if direction.length_squared() == 0:
            return
        step = direction.normalize() * actor.speed * dt
        for axis in (0, 1):
            actor.pos[axis] += step[axis]
            for building in self.buildings:
                if not building.solid or not actor.rect.colliderect(building.rect):
                    continue
                if axis == 0:
                    actor.pos.x = building.rect.left-actor.radius if step.x > 0 else building.rect.right+actor.radius
                else:
                    actor.pos.y = building.rect.top-actor.radius if step.y > 0 else building.rect.bottom+actor.radius
            actor.pos.x = max(actor.radius, min(C.WORLD_WIDTH-actor.radius, actor.pos.x))
            actor.pos.y = max(actor.radius, min(C.WORLD_HEIGHT-actor.radius, actor.pos.y))

    def seek(self, actor, goal, dt, stop=8):
        goal = Vec(goal)
        if actor.pos.distance_squared_to(goal) <= stop*stop:
            return
        actor.path_timer -= dt
        if self.line_clear(actor.pos, goal, actor.radius+3):
            actor.path = []
            self.move(actor, goal-actor.pos, dt)
            return
        if actor.path_timer <= 0 or actor.path_goal.distance_squared_to(goal) > 10000 or actor.path_generation != self.nav.generation:
            actor.path = self.nav.route(actor.pos, goal)
            actor.path_goal = Vec(goal)
            actor.path_generation = self.nav.generation
            actor.path_timer = .8 + self.rng.random()*.3
        while actor.path and actor.pos.distance_to(actor.path[0]) < max(6, actor.speed*dt+1):
            actor.path.pop(0)
        if actor.path:
            self.move(actor, actor.path[0]-actor.pos, dt)

    def shoot(self, actor, target, damage, speed=760, team="friendly"):
        direction = Vec(target)-actor.pos
        if direction.length_squared() < 1:
            return
        direction = direction.normalize()
        actor.aim = direction
        self.projectiles.append(Projectile(actor.pos+direction*(actor.radius+6), direction, team, damage, speed, actor))

    def burst(self, pos, color, count=6):
        for _ in range(count):
            if len(self.particles) >= 190:
                break
            self.particles.append([Vec(pos), Vec(self.rng.uniform(-80,80),self.rng.uniform(-80,80)), self.rng.uniform(.2,.6), color])

    def hurt_actor(self, actor, damage):
        if actor.hp <= 0:
            return
        actor.hp -= damage
        actor.hit_flash = .13
        if actor.kind == "player":
            self.shake = min(6, self.shake+2)
        if actor.hp > 0:
            return
        actor.hp = 0
        self.corpses.append((Vec(actor.pos), actor.kind, actor.radius))
        self.burst(actor.pos, (109,169,171), 10)
        if actor.kind == "elite":
            lines = [(speaker, text.format(name=actor.name)) for speaker,text in story.ALLY_FALLEN]
            self.dialogue.add("fallen_"+actor.name, lines, urgent=True)
            self.notice(f"{actor.name.upper()} HAS FALLEN")

    def hurt_building(self, building, damage):
        if building.kind != "house" or building.hp <= 0:
            return
        building.hp -= damage
        if building.hp <= 0:
            building.hp = 0
            self.burst(building.pos, (181,127,89), 15)
            self.nav.rebuild(self.buildings)
            self.dialogue.add("first_house", story.EVENT_DIALOGUE["first_house"])
            if not self.houses_alive:
                self.dialogue.add("town_lost", story.EVENT_DIALOGUE["town_lost"], urgent=True)

    def hurt_enemy(self, enemy, damage):
        if enemy.dead:
            return
        enemy.hp -= damage
        enemy.hit_flash = .1
        if enemy.hp > 0:
            return
        enemy.dead = True
        self.kills += 1
        self.score += enemy.data["points"]
        self.burst(enemy.pos, enemy.data["color"], 7)
        for person in self.regulars:
            if person.hp <= 0 or person.rescued or person.threatened_until < self.elapsed:
                continue
            if person.pos.distance_squared_to(enemy.pos) < 180**2 and not any(
                not other.dead and other.pos.distance_squared_to(person.pos) < 100**2 for other in self.enemies
            ):
                person.rescued = True
                person.say(self.rng.choice(story.REGULAR_THANKS), 3.0)
                self.rescues += 1
                self.score += C.RESCUE_BONUS
                self.dialogue.add("first_rescue", story.EVENT_DIALOGUE["first_rescue"])

    def spawn_enemy(self):
        stage = C.SPAWN_STAGES[self.stage_index]
        enemy_type = self.rng.choices(list(stage["mix"]), weights=list(stage["mix"].values()))[0]
        cam = self.camera()
        visible = pygame.Rect(int(cam.x)-35, int(cam.y)-35, C.WIDTH+70, C.HEIGHT+70)
        pos = Vec(25,25)
        for _ in range(40):
            side = self.rng.randrange(4)
            if side < 2:
                pos = Vec(cam.x+self.rng.uniform(-120,C.WIDTH+120), cam.y-110 if side == 0 else cam.y+C.HEIGHT+110)
            else:
                pos = Vec(cam.x-110 if side == 2 else cam.x+C.WIDTH+110, cam.y+self.rng.uniform(-120,C.HEIGHT+120))
            pos.x = max(30, min(C.WORLD_WIDTH-30, pos.x))
            pos.y = max(30, min(C.WORLD_HEIGHT-30, pos.y))
            if not visible.collidepoint(pos) and not any(b.solid and b.rect.inflate(65,65).collidepoint(pos) for b in self.buildings):
                break
        pressure = 1+max(0,self.elapsed-C.PRESSURE_START)/180
        self.enemies.append(Enemy(pos, enemy_type, pressure))

    def update_spawner(self):
        self.stage_index = max(i for i,s in enumerate(C.SPAWN_STAGES) if self.score >= s["score"])
        stage = C.SPAWN_STAGES[self.stage_index]
        extra = int(max(0,self.elapsed-C.PRESSURE_START)//45)*2
        cap = min(C.HARD_ENEMY_CAP, stage["cap"]+extra)
        minimum = min(cap, stage["min_enemies"]+extra)
        while sum(not e.dead for e in self.enemies) < minimum:
            self.spawn_enemy()
        if self.elapsed >= self.next_spawn:
            for _ in range(min(stage["batch"], max(0,cap-sum(not e.dead for e in self.enemies)))):
                self.spawn_enemy()
            self.next_spawn = self.elapsed+stage["every"]

    def update_defender(self, actor, dt):
        if actor.hp <= 0:
            return
        enemies = [e for e in self.enemies if not e.dead]
        nearest = min(enemies, key=lambda e:e.pos.distance_squared_to(actor.pos), default=None)
        elite = actor.kind == "elite"
        attack_range = C.ELITE_RANGE if elite else C.REGULAR_RANGE
        if elite and actor.follow:
            goal = self.player.pos+Vec(C.FOLLOW_OFFSETS[actor.index])
            # Follow the player even during combat; hold mode stays in its area.
            self.seek(actor, goal, dt, stop=24)
        elif not elite and nearest and nearest.pos.distance_squared_to(actor.pos) < 300**2:
            # Ordinary squares move slowly within their neighborhood. A nearby
            # triangle can catch them; they need the stronger defenders.
            away = actor.pos-nearest.pos
            distance = away.length()
            if distance < 100 and distance > 0:
                goal = actor.pos+away.normalize()*65
            elif distance > 160:
                goal = nearest.pos
            else:
                goal = actor.pos
            offset = goal-actor.hold
            if offset.length() > 145:
                goal = actor.hold+offset.normalize()*145
            self.seek(actor,goal,dt,stop=8)
        else:
            self.seek(actor, actor.hold, dt, stop=8)
        if nearest and nearest.pos.distance_squared_to(actor.pos) < attack_range**2:
            actor.aim = (nearest.pos-actor.pos).normalize() if nearest.pos != actor.pos else Vec(0,-1)
            if actor.fire_timer <= 0 and self.line_clear(actor.pos, nearest.pos):
                self.shoot(actor, nearest.pos, C.ELITE_DAMAGE if elite else C.REGULAR_DAMAGE)
                actor.fire_timer = C.ELITE_FIRE_INTERVAL if elite else C.REGULAR_FIRE_INTERVAL
            if not elite and nearest.pos.distance_squared_to(actor.pos) < 160**2:
                actor.threatened_until = self.elapsed+4
                if actor.speech_cooldown <= 0:
                    actor.say(self.rng.choice(story.REGULAR_PANIC))
                    actor.speech_cooldown = self.rng.uniform(6,10)

    def update_enemy(self, enemy, dt):
        if enemy.dead:
            return
        enemy.target_timer -= dt
        if enemy.target_timer <= 0 or enemy.target is None or enemy.target.hp <= 0:
            choices = self.defenders()+[b for b in self.houses if b.hp > 0]
            def priority(target):
                point = target.edge(enemy.pos) if isinstance(target,Building) else target.pos
                weight = .72 if enemy.enemy_type == "brute" and isinstance(target,Building) else 1
                if enemy.enemy_type == "runner" and not isinstance(target,Building):
                    weight = .8
                return enemy.pos.distance_squared_to(point)*weight
            enemy.target = min(choices,key=priority,default=None)
            enemy.target_timer = .7+self.rng.random()*.3
        target = enemy.target
        if target is None:
            return
        is_house = isinstance(target,Building)
        hit_point = target.edge(enemy.pos) if is_house else target.pos
        direction = hit_point-enemy.pos
        distance = direction.length()
        if distance > 0:
            enemy.aim = direction/distance
        ranged = enemy.data.get("range",0)
        if ranged and distance < ranged and self.line_clear(enemy.pos,hit_point-enemy.aim*2):
            if enemy.fire_timer <= 0:
                self.shoot(enemy, hit_point, enemy.damage, speed=350, team="enemy")
                enemy.fire_timer = enemy.data["attack_every"]
        else:
            reach = enemy.radius+7 if is_house else enemy.radius+target.radius+5
            if distance <= reach:
                if enemy.fire_timer <= 0:
                    self.hurt_building(target,enemy.damage) if is_house else self.hurt_actor(target,enemy.damage)
                    enemy.fire_timer = enemy.data["attack_every"]
            else:
                goal = hit_point-enemy.aim*(enemy.radius+3) if is_house else hit_point
                self.seek(enemy,goal,dt,stop=3 if is_house else reach-4)

    def update_battery(self, dt):
        self.battery_timer -= dt
        if not self.battery_on or self.battery_ammo <= 0 or self.battery_timer > 0:
            return
        options = []
        for node in C.DEFENSE_NODES:
            pos = Vec(node)
            for enemy in self.enemies:
                d = pos.distance_squared_to(enemy.pos)
                if not enemy.dead and d < C.DEFENSE_RANGE**2 and self.line_clear(pos,enemy.pos):
                    options.append((d,pos,enemy))
        if options:
            _, pos, enemy = min(options,key=lambda item:item[0])
            direction = (enemy.pos-pos).normalize() if enemy.pos != pos else Vec(0,-1)
            self.projectiles.append(Projectile(pos,direction,"battery",C.DEFENSE_DAMAGE,1100))
            self.battery_ammo -= 1
            self.battery_timer = C.DEFENSE_FIRE_INTERVAL
            if self.battery_ammo == 0:
                self.battery_on = False
                self.dialogue.add("battery_empty",story.EVENT_DIALOGUE["battery_empty"],urgent=True)

    def update_projectiles(self, dt):
        for shot in self.projectiles:
            old = Vec(shot.pos)
            shot.pos += shot.velocity*dt
            shot.remaining -= dt
            if shot.remaining <= 0 or not (0 <= shot.pos.x <= C.WORLD_WIDTH and 0 <= shot.pos.y <= C.WORLD_HEIGHT):
                shot.dead = True
                continue
            hits = []
            a,b = (int(old.x),int(old.y)), (int(shot.pos.x),int(shot.pos.y))
            for building in self.buildings:
                if not building.solid:
                    continue
                clip = building.rect.clipline(a,b)
                if clip:
                    hits.append((old.distance_squared_to(clip[0]),"building",building))
            targets = self.defenders() if shot.team == "enemy" else [e for e in self.enemies if not e.dead]
            for target in targets:
                clip = target.rect.inflate(4,4).clipline(a,b)
                if clip:
                    hits.append((old.distance_squared_to(clip[0]),"actor",target))
            if not hits:
                continue
            _, kind, target = min(hits,key=lambda hit:hit[0])
            shot.dead = True
            if kind == "building":
                if shot.team == "enemy":
                    self.hurt_building(target,shot.damage)
            elif shot.team == "enemy":
                self.hurt_actor(target,shot.damage)
            else:
                self.hurt_enemy(target,shot.damage)
        self.projectiles = [s for s in self.projectiles if not s.dead]

    def update_collapse(self, dt):
        if self.elapsed < C.TOWN_COLLAPSE_AT:
            return
        self.dialogue.add("collapse",story.EVENT_DIALOGUE["collapse"],urgent=True)
        if self.elapsed >= self.next_burn:
            intact = [b for b in self.houses if b.hp > 0 and not b.burning]
            if intact:
                self.rng.choice(intact).burning = True
            self.next_burn = self.elapsed+C.COLLAPSE_HOUSE_INTERVAL
        for house in self.houses:
            if house.burning and house.hp > 0:
                self.hurt_building(house,C.COLLAPSE_HOUSE_DAMAGE*dt)
        if self.houses_alive == 0:
            damage = C.FINAL_ATTRITION_DAMAGE+max(0,self.elapsed-C.TOWN_COLLAPSE_AT)/30
            for actor in self.defenders():
                self.hurt_actor(actor,damage*dt)

    def update(self, dt, movement=Vec(), mouse=(500,350), firing=False):
        if self.player.hp <= 0:
            return
        self.elapsed += dt
        self.score += C.SURVIVAL_POINTS_PER_SECOND*dt
        self.toast_time -= dt
        self.shake = max(0,self.shake-dt*15)
        for actor in self.defenders()+self.enemies:
            actor.fire_timer -= dt
            actor.hit_flash = max(0,actor.hit_flash-dt)
            actor.bubble_time -= dt
            actor.speech_cooldown -= dt
        self.move(self.player,Vec(movement),dt)
        mouse_world = Vec(mouse)+self.camera()
        delta = mouse_world-self.player.pos
        if delta.length_squared() > 1:
            self.player.aim = delta.normalize()
        if firing and self.player.fire_timer <= 0:
            self.shoot(self.player,mouse_world,C.PLAYER_DAMAGE,C.PLAYER_BULLET_SPEED)
            self.player.fire_timer = C.PLAYER_FIRE_INTERVAL
        self.update_spawner()
        for actor in self.elites+self.regulars:
            self.update_defender(actor,dt)
        for enemy in self.enemies:
            self.update_enemy(enemy,dt)
        self.update_battery(dt)
        self.update_projectiles(dt)
        self.enemies = [e for e in self.enemies if not e.dead]
        self.update_collapse(dt)
        if self.elapsed >= self.next_house_bonus:
            self.score += self.houses_alive*C.HOUSE_BONUS_EACH
            self.next_house_bonus = self.elapsed+C.HOUSE_BONUS_INTERVAL
        for threshold,lines in story.SCORE_DIALOGUE:
            if self.score >= threshold:
                self.dialogue.add("score_"+str(threshold),lines)
        self.dialogue.update(dt,{a.name for a in self.elites if a.hp > 0})
        for particle in self.particles:
            particle[0] += particle[1]*dt
            particle[2] -= dt
        self.particles = [p for p in self.particles if p[2] > 0]
        self.corpses = self.corpses[-120:]
