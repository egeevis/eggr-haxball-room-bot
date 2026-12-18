"use strict";

function createEggrRoom(HBInit, options = {}) {
  const { teamSize = 3, maxPlayers = 16, token, roomName = "eggr room bot",
    isPublic = false, minutes = 3, scoreLimit = 3 } = options;
  if (!Number.isInteger(teamSize) || teamSize < 1 || teamSize * 2 > maxPlayers) {
    throw new RangeError("Invalid team size");
  }
  const room = HBInit({ roomName, maxPlayers, token, public: isPublic, noPlayer: true });
  const queue = [];
  const afk = new Set();
  const activity = new Map();
  const warned = new Set();
  let phase = "idle";
  let timer;
  let format = 0;
  let winner = 0;
  let winnerIds = [];

  room.setDefaultStadium("Classic");
  room.setTeamsLock(true);

  const players = () => room.getPlayerList();
  const available = () => queue.filter(id => !afk.has(id) && room.getPlayer(id));
  const reply = (message, id) => room.sendAnnouncement(message, id);

  function markActive(player) {
    activity.set(player.id, room.getScores()?.time ?? 0);
    warned.delete(player.id);
  }

  function reconcile() {
    clearTimeout(timer);
    if (phase === "idle") {
      const ids = available();
      if (ids.length === 0) return;
      const nextFormat = ids.length >= teamSize * 2 ? teamSize : 0;
      timer = setTimeout(() => {
        const current = available();
        if (current.length === 0 || (nextFormat && current.length < nextFormat * 2)) {
          reconcile();
          return;
        }
        format = nextFormat;
        const retained = winnerIds.filter(id => current.includes(id)).slice(0, format);
        const waiting = current.filter(id => !retained.includes(id));
        const red = winner === 1 ? retained : [];
        const blue = winner === 2 ? retained : [];
        const slots = format || Math.min(teamSize, Math.ceil(current.length / 2));

        while (waiting.length && (red.length < slots || blue.length < slots)) {
          const team = red.length <= blue.length ? red : blue;
          team.push(waiting.shift());
        }
        for (const player of players()) {
          const team = red.includes(player.id) ? 1 : blue.includes(player.id) ? 2 : 0;
          if (player.team !== team) room.setPlayerTeam(player.id, team);
        }
        room.setTimeLimit(format ? minutes : 0);
        room.setScoreLimit(format ? scoreLimit : 0);
        phase = "starting";
        room.startGame();
      }, nextFormat ? 3000 : 0);
      return;
    }

    if (phase === "warmup" && available().length >= teamSize * 2) {
      phase = "stopping";
      room.stopGame();
    } else if (phase === "warmup" || phase === "match") {
      // Re-read teams after Headless applies queued team changes.
      timer = setTimeout(fillVacancies, 0);
    }
  }

  function fillVacancies() {
    if (phase !== "warmup" && phase !== "match") return;
    const active = players().filter(player => player.team && !afk.has(player.id));
    const activeIds = new Set(active.map(player => player.id));
    const waiting = available().filter(id => !activeIds.has(id));
    const counts = [0, active.filter(player => player.team === 1).length,
      active.filter(player => player.team === 2).length];
    if (active.length === 0) {
      phase = "stopping";
      room.stopGame();
      return;
    }
    while (waiting.length) {
      const team = counts[1] <= counts[2] ? 1 : 2;
      if (counts[team] >= (format || teamSize)) break;
      room.setPlayerTeam(waiting.shift(), team);
      counts[team]++;
    }
  }

  function rotate(id) {
    const index = queue.indexOf(id);
    if (index < 0) return;
    queue.splice(index, 1);
    queue.push(id);
  }

  function sitOut(player) {
    afk.add(player.id);
    rotate(player.id);
    room.setPlayerTeam(player.id, 0);
    reconcile();
  }

  room.onPlayerJoin = player => {
    queue.push(player.id);
    reply("Use !help for room commands.", player.id);
    reconcile();
  };
  room.onPlayerLeave = player => {
    const index = queue.indexOf(player.id);
    if (index >= 0) queue.splice(index, 1);
    afk.delete(player.id);
    activity.delete(player.id);
    warned.delete(player.id);
    reconcile();
  };
  room.onPlayerTeamChange = player => {
    markActive(player);
    if (player.team === 0) reconcile();
  };
  room.onGameStart = () => {
    phase = format ? "match" : "warmup";
    activity.clear();
    warned.clear();
    players().forEach(markActive);
    reconcile();
  };
  room.onGameStop = () => {
    phase = "idle";
    reconcile();
  };
  room.onPlayerActivity = markActive;
  room.onGameTick = () => {
    const scores = room.getScores();
    if (!scores || (phase !== "match" && phase !== "warmup")) return;
    for (const player of players()) {
      if (!player.team || afk.has(player.id)) continue;
      const idle = scores.time - (activity.get(player.id) ?? 0);
      if (idle >= 35) {
        reply("Moved to spectators for inactivity. Use !afk to return.", player.id);
        sitOut(player);
      } else if (idle >= 25 && !warned.has(player.id)) {
        warned.add(player.id);
        reply("Move within 10 seconds to stay on the field.", player.id);
      }
    }
  };
  room.onTeamVictory = scores => {
    if (phase !== "match") return;
    winner = scores.red > scores.blue ? 1 : 2;
    winnerIds = players().filter(player => player.team === winner && !afk.has(player.id))
      .map(player => player.id);
    players().filter(player => player.team && player.team !== winner)
      .forEach(player => rotate(player.id));
  };
  room.onPlayerChat = (player, message) => {
    const command = message.trim().toLowerCase();
    if (command === "!help") {
      reply("!help commands | !afk sit out or return | !t <message> team chat", player.id);
      return false;
    }
    if (command === "!afk") {
      if (afk.delete(player.id)) reconcile();
      else sitOut(player);
      return false;
    }
    if (command === "!t" || command.startsWith("!t ")) {
      const body = message.trim().slice(2).trim();
      if (player.team && body) {
        for (const teammate of players().filter(member => member.team === player.team)) {
          reply("[Team] " + player.name + ": " + body, teammate.id);
        }
      } else reply("Team chat needs a team and a message.", player.id);
      return false;
    }
    return true;
  };
  return room;
}

if (typeof module !== "undefined") module.exports = { createEggrRoom };
