# English Corner for Teachers

Interactive English games for young learners (ages 5–6), organised by the units of *Ready Steady 2A*.
The first screen shows the units; **Unit 2 – I Love My Family!**, **Unit 3 – Farm Animals**, **Unit 4 – The Restaurant**, **Unit 5 – My Hobbies!** and **Unit 6 – Be Healthy!** are ready, the others are coming soon.

**Unit 4** opens *Momo's Little Restaurant* (folder [`restaurant/`](restaurant/)): twelve speaking missions with Chef Momo – food words, "What do you want? I want …, please.", "Here you are. / Thank you!", ten–twelve, sweet / delicious / tasty, table manners, the Little Red Hen and a Little Chef certificate.

**Unit 5** (inside `index.html`, pictures in `assets/u5/`, voices in `assets/audio/u5/`): eight class games for hobbies, "Do you like …? Yes, I do. / No, I don't.", thirteen–fifteen and circle / square / rectangle – Look & Listen, Listen & Touch, Act it out!, Mystery Door, Class Survey, We Share!, Shapes & Numbers, Spin & Act!.

**Unit 6** opens *Healthy Town* (folder [`healthy/`](healthy/)): twelve stations on a map – Healthy Habits, Listen and Find, the Habits Playground (brushing, hand-washing, a healthy plate, bedtime, exercise), Listen and Do / Be the Teacher, Clean or Dirty?, Let's Talk (role-plays of the book dialogues, three support levels), *Listen, Say & Move!* (an original chant with browser-made drums instead of the book song), Memory Match, What's Missing?, a story, Mystery Cards and the Healthy Hero speaking challenge. The child always gets a model, a hint and a replay; nothing moves on by itself. No microphone, nothing recorded; progress in localStorage (old progress is carried over).

**Unit 3** opens *The Enchanted Farm* (folder [`farm/`](farm/), link: https://nazrin-teacher.github.io/my-family/farm/): fourteen speaking missions with Pip the chick (from Meet the Animals to the Farm Festival). In Classroom mode Pip calls one child at a time by name, using the class list from this site's Settings → Names; the microphone button appears only in Home mode.

**Class show** opens *When I Grow Up!* (folder [`jobs/`](jobs/)): fifteen games and a full rehearsal of a class play with twenty jobs and costumes.

**Classes:** Settings → *Load class lists* reads a class-lists file (`.json`) kept by the school. The site then asks "Which class?" when it opens (once per browser session); the name picker, star rewards and the farm's name turns use the chosen class. Names stay on that device only — they are never part of this public site. Inside Unit 2 the teacher chooses a topic:

- **Family members:** mum, dad, grandma, grandpa, sister, brother, baby brother, baby sister, uncle, aunt, cousin.
- **Body parts:** face, eyes, ears, nose, mouth, hair, arms, body; tall, short, thin, fat, curly, straight.
  Language: *Who is she? She's my mum. She is tall. She has got curly hair. What colour eyes has she got?*
  Activities: Funny Body, Mystery Door, Magic Paint (Easy / Medium with microphone), Design your character.

Made for classroom smart boards; also works on computers, tablets and phones.

## Games
1. Hello, family!
2. Look & Listen
3. Listen & Touch
4. Flashlight
5. He or She?
6. Listen & Choose
7. Peek-a-boo!
8. What's missing?
9. Memory Game
10. Spin & Act!
11. Family Review

## Features
- **Natural recorded voice:** every instruction and sentence is a recorded clip (`assets/audio/`), so it sounds the same on every device. Children's names use the device voice.
- **Speaking step:** after a correct answer the class says the sentence out loud ("Who is she? She is my mum."); the teacher presses *We said it!* to give the star.
- **Magic name picker:** add your class list in *Settings → Names*; names float around a magic hat and the picked name is spoken. Everyone gets one turn per round; absent children can be skipped.
- **Star reward:** tap the children who are behaving well, then *Star draw!*
- **Settings:** classroom / home mode, teams, voice, speed and the words to practise.
- No reading needed: every instruction is spoken.

## Privacy
Names, stars and settings are saved only in the browser of the device you use (localStorage). Nothing is sent to a server.

## Publish with GitHub Pages
1. Upload the contents of this folder (`index.html`, `assets/`, `favicon.svg`, `.nojekyll`, `README.md`) to a public repository.
2. Repository **Settings → Pages → Build and deployment**: Source *Deploy from a branch*, Branch *main*, folder */ (root)*, then **Save**.
3. After a minute or two the site is live at `https://<username>.github.io/<repository>/`.

Works offline too: download the folder and open `index.html` in Chrome or Edge.

## Credits
Voice clips generated with the open-source Kokoro TTS model (Apache-2.0), voice "Bella" (af_bella) across the whole site; every clip was checked with two speech recognisers.

---

## Errol the Eagle · Lesson 10

Interactive games for 5-year-olds (school things & colours): https://nazrin-teacher.github.io/my-family/errol/

Self-contained page in [`errol/index.html`](errol/index.html) (images embedded, music generated in the browser).
