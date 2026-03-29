# API / WS Protocol

## HTTP

- `POST /auth/guest`
- `GET /meta/profile`
- `GET /meta/books`
- `POST /meta/loadout/preview`
- `POST /meta/loadout/commit`
- `POST /match/join`
- `POST /match/reconnect`
- `POST /match/leave`

## WebSocket Commands

- `cmd.match.ready`
- `cmd.squad.rerollInitialGeneral`
- `cmd.squad.swapFormation`
- `cmd.city.move`
- `cmd.city.search.start`
- `cmd.city.search.stop`
- `cmd.city.ambush.toggle`
- `cmd.item.use`
- `cmd.star.use`
- `cmd.market.buyStar`
- `cmd.encounter.respond`
- `cmd.loot.choose`
- `cmd.extract.start`
- `cmd.extract.cancel`
- `cmd.match.forceQuit`

## WebSocket Events

- `evt.room.snapshot`
- `evt.room.delta`
- `evt.city.exhausted`
- `evt.player.actionStarted`
- `evt.player.actionCancelled`
- `evt.encounter.warning`
- `evt.encounter.started`
- `evt.encounter.resolved`
- `evt.loot.required`
- `evt.book.dropped`
- `evt.extract.completed`
- `evt.player.dead`
- `evt.match.settlement`
