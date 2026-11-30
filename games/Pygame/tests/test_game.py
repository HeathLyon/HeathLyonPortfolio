"""Behavior checks: run with Python from any folder after installing pygame-ce."""
import os
os.environ.setdefault("SDL_VIDEODRIVER","dummy")
os.environ.setdefault("SDL_AUDIODRIVER","dummy")
os.environ.setdefault("PYGAME_HIDE_SUPPORT_PROMPT","1")
import asyncio
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"game"))
import pygame
import settings as C
import scores
import main
import story
from siege import World, Body, Enemy, Projectile, Vec


class SiegeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        pygame.init()
        cls.screen=pygame.display.set_mode((C.WIDTH,C.HEIGHT))

    @classmethod
    def tearDownClass(cls):
        pygame.quit()

    def test_mouse_aim_uses_world_coordinates_after_camera_motion(self):
        world=World(seed=1)
        world.update(.02,Vec(1,0),(850,250),True)
        shot=next(p for p in world.projectiles if p.source is world.player)
        expected=(Vec(850,250)+world.camera()-world.player.pos).normalize()
        self.assertGreater(shot.velocity.normalize().dot(expected),.99999)

    def test_stage_floor_mix_and_population_cap(self):
        world=World(seed=2)
        for stage in C.SPAWN_STAGES:
            world.score=stage['score'];world.enemies=[]
            world.update_spawner()
            self.assertEqual(len(world.enemies),stage['min_enemies'])
            self.assertTrue(all(e.enemy_type in stage['mix'] for e in world.enemies))
            for _ in range(30):
                world.next_spawn=0;world.update_spawner()
            self.assertLessEqual(len(world.enemies),stage['cap'])

    def test_elite_hold_is_permanent_until_toggled(self):
        world=World(seed=1)
        ally=world.elites[0]
        world.toggle_ally(0)
        anchor=Vec(ally.pos)
        world.player.pos+=Vec(250,0)
        for _ in range(180): world.update_defender(ally,1/60)
        self.assertLess(ally.pos.distance_to(anchor),2)
        world.toggle_ally(0)
        for _ in range(180): world.update_defender(ally,1/60)
        self.assertGreater(ally.pos.distance_to(anchor),100)
        world.hurt_actor(ally,99999)
        world.toggle_ally(0)
        self.assertEqual(ally.hp,0)
        self.assertEqual(world.elites_alive,3)

    def test_pathfinding_routes_around_house(self):
        world=World(seed=1)
        actor=Body((950,600),'elite','Test')
        goal=Vec(1170,600)
        for _ in range(500): world.seek(actor,goal,1/60,stop=8)
        self.assertLess(actor.pos.distance_to(goal),12)
        self.assertFalse(any(b.solid and b.rect.colliderect(actor.rect) for b in world.buildings))

    def test_projectile_hits_cover_before_enemy(self):
        world=World(seed=1)
        enemy=Enemy((1200,600),'grunt')
        world.enemies=[enemy]
        world.projectiles=[Projectile((950,600),(1,0),'friendly',999,1000)]
        world.update_projectiles(.4)
        self.assertEqual(enemy.hp,enemy.max_hp)
        self.assertFalse(world.projectiles)

    def test_battery_spends_only_its_finite_ammunition(self):
        world=World(seed=1)
        world.battery_ammo=3
        world.toggle_battery()
        world.update_battery(.5)
        self.assertEqual(world.battery_ammo,3)
        world.enemies=[Enemy((1200,880),'grunt')]
        for _ in range(8): world.update_battery(.2)
        self.assertEqual(world.battery_ammo,0)
        self.assertFalse(world.battery_on)
        self.assertEqual(len(world.projectiles),3)

    def test_normal_square_loses_one_on_one(self):
        world=World(seed=2)
        world.buildings=[];world.nav.rebuild([])
        world.player.pos=Vec(2100,1700)
        person=Body((1100,900),'regular')
        enemy=Enemy((1180,900),'grunt')
        world.regulars=[person];world.elites=[];world.enemies=[enemy]
        world.next_spawn=999999
        stage={'score':0,'min_enemies':0,'cap':1,'every':999999,'batch':0,'mix':{'grunt':1}}
        with patch.object(C,'SPAWN_STAGES',[stage]):
            for _ in range(1200):
                world.update(1/60)
                if person.hp<=0: break
        self.assertEqual(person.hp,0)
        self.assertGreater(enemy.hp,0)

    def test_rescue_thanks_and_bonus_happen_once(self):
        world=World(seed=2)
        person=world.regulars[0]
        person.threatened_until=10
        enemy=Enemy(person.pos+Vec(60,0),'grunt')
        world.enemies=[enemy]
        world.hurt_enemy(enemy,999)
        self.assertTrue(person.rescued)
        self.assertIn(person.bubble,story.REGULAR_THANKS)
        self.assertEqual(world.rescues,1)
        old_score=world.score
        world.hurt_enemy(enemy,999)
        self.assertEqual(world.score,old_score)

    def test_collapse_eventually_ends_the_town_and_player(self):
        world=World(seed=1)
        with patch.object(C,'TOWN_COLLAPSE_AT',0),patch.object(C,'COLLAPSE_HOUSE_INTERVAL',1):
            world.next_burn=0
            for second in range(240):
                world.elapsed=second
                world.update_collapse(1)
        self.assertEqual(world.houses_alive,0)
        self.assertEqual(world.player.hp,0)

    def test_regular_and_honor_endings_and_all_screens(self):
        async def exercise():
            with tempfile.TemporaryDirectory() as temp,patch.object(scores,'LOCAL_FILE',Path(temp)/'scores.json'):
                for value,ending in [(0,'fallen'),(C.HONOR_SCORE,'honor')]:
                    app=main.App(self.screen)
                    app.draw()
                    app.event(pygame.event.Event(pygame.TEXTINPUT,text='Heathx'))
                    app.event(pygame.event.Event(pygame.KEYDOWN,key=pygame.K_BACKSPACE))
                    self.assertEqual(app.name,'Heath')
                    app.start();app.draw()
                    app.world.score=value
                    app.world.hurt_actor(app.world.player,99999)
                    app.die()
                    await app.save_task
                    self.assertEqual(app.payload['ending'],ending)
                    for _ in range(1800): app.update(.05)
                    self.assertTrue(app.end_done)
                    app.draw()
                    app.event(pygame.event.Event(pygame.KEYDOWN,key=pygame.K_RETURN))
                    self.assertEqual(app.state,'scores')
                    app.draw()
                    # Reset for the next iteration's explicit typing check.
                    scores.LOCAL_FILE.unlink(missing_ok=True)
        asyncio.run(exercise())

    def test_threshold_and_cache_prevent_extra_network_requests(self):
        async def exercise():
            with tempfile.TemporaryDirectory() as temp,patch.object(scores,'LOCAL_FILE',Path(temp)/'scores.json'),patch.object(C,'GOOGLE_SCRIPT_URL','https://example.test/exec'):
                calls=[]
                async def fake(action,payload=None):
                    calls.append(action)
                    return {'ok':True,'scores':[{'name':'Other','score':900}]}
                with patch.object(scores,'request',fake):
                    store=scores.ScoreStore()
                    low={'name':'Heath','score':C.MIN_SUBMIT_SCORE-1,'run_id':'a'}
                    await store.finish(low)
                    await store.finish(low)
                    self.assertEqual(calls,['list'])
                    await store.finish({'name':'Heath','score':C.MIN_SUBMIT_SCORE,'run_id':'b'})
                    self.assertEqual(calls,['list','submit'])
                    self.assertFalse(store.pending)
                    self.assertTrue(store.shared)
        asyncio.run(exercise())

    def test_failed_submission_survives_reload_and_retries_same_id(self):
        async def exercise():
            with tempfile.TemporaryDirectory() as temp,patch.object(scores,'LOCAL_FILE',Path(temp)/'scores.json'),patch.object(C,'GOOGLE_SCRIPT_URL','https://example.test/exec'):
                payload={'name':'Heath','score':C.MIN_SUBMIT_SCORE,'run_id':'persistent-id'}
                async def fail(*args): raise RuntimeError('offline')
                store=scores.ScoreStore()
                with patch.object(scores,'request',fail): await store.finish(payload)
                reloaded=scores.ScoreStore()
                self.assertEqual(reloaded.pending[0]['run_id'],'persistent-id')
                async def accept(action,p):
                    self.assertEqual(p['run_id'],'persistent-id')
                    return {'ok':True,'scores':[{'name':'Heath','score':p['score']}]}
                with patch.object(scores,'request',accept): await reloaded.retry()
                self.assertFalse(reloaded.pending)
                self.assertTrue(reloaded.shared)
        asyncio.run(exercise())


if __name__=='__main__':
    unittest.main(verbosity=2)
