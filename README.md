# eggr room bot

A single-room HaxBall bot with automatic warm-up and matches, a spectator queue,
winner-stays rotation, live substitutions, AFK handling, and team chat.
The bot sends English command feedback and AFK reminders directly to players.
Match state lives in memory.

## Start a room

1. Open the [HaxBall Headless Host](https://www.haxball.com/headless) in a browser.
2. In that tab's developer console, paste the contents of `bot.js`. Then run:

   ```js
   createEggrRoom(HBInit, { roomName: "eggr room bot", teamSize: 3 });
   ```

3. Complete the Headless CAPTCHA and open the generated room link. If you already
   have a Headless token, pass it as the `token` option in your own console.
   Keep the host tab open.

Rooms are unlisted by default. Pass `isPublic: true` to list your room. A regular
match starts when there are enough players for two full teams. The default match
is 3v3, with a three-minute time limit and a three-goal score limit. A tie at the
time limit goes to overtime under the standard HaxBall rules.

Type `!help` in the room for the command list. Use GitHub Issues for bug reports
and feature requests.

## License

[0BSD](LICENSE). Attribution is optional.
