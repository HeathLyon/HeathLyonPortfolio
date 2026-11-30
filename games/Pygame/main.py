"""A small Pygame starter that runs on desktop or in a browser with Pygbag."""

import asyncio
import pygame

# SETTINGS: change these to customize your game.
WIDTH, HEIGHT = 800, 600
FPS = 60
PLAYER_SPEED = 5  # Pixels per frame
BULLET_SPEED = 10

BACKGROUND = (20, 24, 32)
PLAYER_COLOR = (70, 200, 220)
BULLET_COLOR = (255, 220, 80)
TEXT_COLOR = (230, 235, 240)


# OBJECTS: add more classes here, such as Enemy or Coin.
class Bullet(pygame.sprite.Sprite):
    def __init__(self, x, y):
        super().__init__()
        self.image = pygame.Surface((8, 16))
        self.image.fill(BULLET_COLOR)
        self.rect = self.image.get_rect(midbottom=(x, y))
        self.speed = BULLET_SPEED

    def update(self):
        self.rect.y -= self.speed
        if self.rect.bottom <= 0:
            self.kill()  # Remove from all sprite groups once offscreen.


async def main():
    # SETUP: runs once when the game starts.
    pygame.init()
    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    pygame.display.set_caption("HeathFPV - Pygame Browser Starter")
    screen_rect = screen.get_rect()
    clock = pygame.time.Clock()

    player_rect = pygame.Rect(0, 0, 40, 40)
    player_rect.center = screen_rect.center
    bullets = pygame.sprite.Group()

    # Uses Pygame's included font; no extra asset files are needed.
    font = pygame.font.Font(None, 24)
    help_text = font.render(
        "WASD / Arrows: Move    Space: Shoot    Esc: Stop",
        True,
        TEXT_COLOR,
    )

    while True:
        # EVENTS: actions that happen once, such as pressing Space.
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                pygame.quit()
                return
            elif event.type == pygame.KEYDOWN:
                if event.key == pygame.K_ESCAPE:
                    pygame.quit()
                    return
                elif event.key == pygame.K_SPACE:
                    bullets.add(Bullet(player_rect.centerx, player_rect.top))

        # INPUT: continuous actions while a key is held.
        keys = pygame.key.get_pressed()
        if keys[pygame.K_LEFT] or keys[pygame.K_a]:
            player_rect.x -= PLAYER_SPEED
        if keys[pygame.K_RIGHT] or keys[pygame.K_d]:
            player_rect.x += PLAYER_SPEED
        if keys[pygame.K_UP] or keys[pygame.K_w]:
            player_rect.y -= PLAYER_SPEED
        if keys[pygame.K_DOWN] or keys[pygame.K_s]:
            player_rect.y += PLAYER_SPEED

        # UPDATE: move objects and add your collision / scoring code here.
        player_rect.clamp_ip(screen_rect)
        bullets.update()

        # DRAW: clear first, then draw everything you want visible this frame.
        screen.fill(BACKGROUND)
        pygame.draw.rect(screen, PLAYER_COLOR, player_rect)
        bullets.draw(screen)
        screen.blit(help_text, (16, 16))
        pygame.display.flip()

        clock.tick(FPS)
        # REQUIRED FOR BROWSER: give control back to the browser each frame.
        await asyncio.sleep(0)


# Keep this at the end of the file. No extra startup code below it.
if __name__ == "__main__":
    asyncio.run(main())