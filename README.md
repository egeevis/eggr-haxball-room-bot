# eggr HaxBall room bot

A standalone, basic edition of the room bot built for eggr, a HaxBall project with custom player positions and a career mode. This edition runs a single room using the Classic stadium and standard HaxBall physics. It requires no player accounts or database, and room state lives in memory.
You can check out the full version here: eggrhaxball.com | (It's in Turkish currently, but you can play through register: !kayit "password")

## Features

- **Automatic warm-up and matches.** The bot starts a warm-up when a player is available. Once enough players are available for two full teams, it switches to a regular match after a three-second delay. The default is 3v3, with a three-minute time limit and a three-goal score limit. HaxBall handles overtime when the score is tied at the time limit.
- **Spectator queue and winner stays.** Players enter the queue in join order. At the end of a regular match, eligible players from the winning team keep their places and players from the losing team move to the back of the queue. Available spectators fill the remaining places.
- **Live substitutions.** When a place opens during play, the bot brings in the next available spectator and fills the smaller team first. Players marked AFK are skipped.
- **AFK rotation.** Players can sit out or return to the queue with `!afk`. During play, the bot sends a private warning after 25 seconds of inactivity and moves the player to spectators after 35 seconds. Returning players rejoin at the back of the queue.
- **Team chat and help.** Players on the field can use `!t <message>` to chat with teammates. `!help` shows the supported commands. Bot replies and AFK reminders are sent directly to players. The bot sends no room-wide announcements.

## Start a room

1. Open the [HaxBall Headless Host](https://www.haxball.com/headless) in a browser.
2. In that tab's developer console, paste the contents of [bot.js](bot.js). Then run:

   ```js
   createEggrRoom(HBInit, { roomName: "eggr room bot", teamSize: 3 });
   ```

3. Complete the Headless CAPTCHA and open the generated room link. If you already
   have a Headless token, pass it as the `token` option in your own console.
   Keep the host tab open.

## Room options

| Option | Default | What it controls |
| --- | --- | --- |
| `roomName` | `eggr room bot` | Name shown in HaxBall |
| `isPublic` | `false` | Whether the room appears in the public room list |
| `maxPlayers` | `16` | Room capacity, including spectators |
| `teamSize` | `3` | Players per team in a regular match |
| `minutes` | `3` | Regular match time limit in minutes |
| `scoreLimit` | `3` | Goals needed to win a regular match |
| `token` | Optional | Headless token to skip the CAPTCHA |

## Feedback

Use [GitHub Issues](https://github.com/egeevis/eggr-haxball-room-bot/issues) for bug reports and feature requests.

## License

[0BSD](LICENSE). Attribution is optional.
