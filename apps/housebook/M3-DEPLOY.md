# M3 deploy: lasting links (NOT DONE, waits on Stephen's word)

Nothing here has run. The rules are UNVERIFIED until they meet the emulator. The client is built and tested only against
the in page mock store (`mockStore` in index.html), which enforces the same rules.

## What turns it on, in order

1. Rules. Paste `firestore.rules.fragment` inside the documents block of the rules that the project sws-apps-9646d
   deploys (today that file is `apps/signup-sheets/firestore.rules`). Run the emulator against it first:
   `firebase emulators:start --only firestore --project sws-apps-9646d` and try create, a good update, a wrong secret,
   a second create on the same id, a delete, a list. Unverified points: `hashing.sha256(string).toHexString()` and its
   case, and `request.time + duration.value(400, 'd')`.
2. The TTL policy (deletes a box 13 months after its last update):
   `gcloud firestore fields ttls update exp --collection-group=hbGuides --enable-ttl --project=sws-apps-9646d`
3. The client: in `apps/housebook/index.html` set `const LASTING_LIVE=true;` (the store becomes `restStore`, plain
   fetch to firestore.googleapis.com, no SDK, no sign in), remove the `?lasting=1` gate if the switch should show for
   everyone, rewrite the privacy page's "lasting link" section from "not yet" to "now", bump CACHE and the buildtag.
   `test/check.mjs` fails while LASTING_LIVE is true: change that one check in the same commit, on purpose.
4. The one line that would deploy rules and the app together, from the repo root, once 1 to 3 are done:
   `firebase deploy --only firestore:rules,hosting --project sws-apps-9646d`

## What it costs and what it keeps

One small document per guide that a host switches on (at most 32 KB of ciphertext), read once per guest open. The
server never holds the key, the house data, the secrets or anything private: a locked box, the hash of the next
secret, a counter and an expiry.
