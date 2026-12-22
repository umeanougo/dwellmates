# Event catalog

Each event is inserted in the same SQLite transaction as the state change. The envelope includes a random ID, type, schema version 1, epoch milliseconds, source module, aggregate ID, command correlation ID, empty payload, processing status, retry counter and error summary. No text, secrets, names or contact details are inserted into the envelope.

| Producer       | Events                                                                                              | Local activity category |
| -------------- | --------------------------------------------------------------------------------------------------- | ----------------------- |
| authentication | UserRegistered                                                                                      | Accounts                |
| profiles       | ProfileCreated, ProfileUpdated, HousingIntentChanged, ItemSaved, ItemUnsaved                        | Discovery               |
| preferences    | PreferencesUpdated                                                                                  | Discovery               |
| properties     | PropertyPublished, PropertyUpdated, PropertyUnavailable                                             | Discovery               |
| connections    | ConnectionRequested, ConnectionAccepted, ConnectionDeclined, ConnectionCancelled, ConnectionRemoved | Connections             |
| messaging      | MessageSent                                                                                         | Messaging               |
| moderation     | UserBlocked, UserReported                                                                           | Safety                  |

The typed registry routes version 1 events to the notification module’s local activity projection. This feeds the developer counts. Each activity record uses the event ID as a primary key. Replay cannot duplicate it. The dashboard omits the aggregate ID. Initial seeded events describe fictional listings.

Next.js schedules one batch after each successful command response. Dev can also process a batch manually. Up to 50 oldest pending or retryable events are selected in an immediate transaction. A savepoint rolls back partial handler work. Success marks processed, and failure stores a fixed safe summary and increments the counter. After three failed attempts the row remains failed until operator investigation. No scheduler runs when the app is idle. A production deployment needs an independent worker with backoff, alerting and retention. No external notification is sent.

The transaction determines membership, blocking and ownership. Ranking is recalculated on read. Neither requires successful event delivery.
