# Forum Content Manager

@connector:github:"GitHub API" Mitt repo: https://github.com/HannesAlexandersson/trappa-ner/
jag behöver hjälp med ett issue . issuet är detta:
rubrik:
Forum 3 Delete old threads/posts

Description:
This needs a little more thought than simply adding a delete button.
I'd recommend:
Users can delete their own threads/replies.
Potentially:
Moderators/admins can delete other users' content.
And instead of physically deleting immediately, I'd strongly consider a soft-delete field such as:
deleted_at
That gives you much better control later for moderation, reporting, auditability, etc.
We should also decide whether deleting a thread deletes its replies or whether the thread becomes something like:
This thread has been deleted.
I would lean toward retaining the thread/reply records and hiding the content rather than cascading hard deletion.

Så basicly behöver jag fixa så att användaren kan ta bort

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/bdb1bf6b-4d85-4c78-9b6c-2b8337f8a641).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
