# Event catalog

Events are inserted in the same SQLite transaction as the state change. Each row carries a random ID, type, schema version 1, epoch milliseconds, source module, aggregate ID, command correlation ID, an empty payload, status, retries and error summary.

| Producer       | Events                                                                       |
| -------------- | ---------------------------------------------------------------------------- |
| authentication | UserRegistered                                                               |
| profiles       | ProfileCreated, ProfileUpdated, HousingIntentChanged, ItemSaved, ItemUnsaved |
| preferences    | PreferencesUpdated                                                           |
| properties     | PropertyPublished, PropertyUpdated, PropertyUnavailable                      |

The v1.0 outbox captures pending events only. The next increment consumes operational metadata. No business operation waits for an event to grant access.
