import type { SecretContent } from '../../src/types/content';

/**
 * Server-only starting point for the private page.
 * This file is bundled with the server functions, never with the public site.
 * The owner should replace it in the editor at /admin.
 */
export const secretContentTemplate: SecretContent = {
  letterTitle: 'The Letter With No Map',
  letterBody: `My dearest Yumna,

If you are reading this, you found the door that does not advertise itself. I should not be surprised. You have always been the kind of person who notices the small light in the corner of the room.

I wanted a place to tell you the things that are too quiet for an ordinary page. So here it is: I admire you more than I know how to say. Not the polished, effortless version of you that the world sees, but the real one — the one who thinks deeply, cares completely, and keeps choosing kindness even when it is difficult.

You are my favourite discovery. Not because you are perfect, but because you are true. Because your heart is wide awake. Because being near you makes the world feel less like a place to survive and more like a place to love.

Remember this letter on the days when your own mind is unkind to you. I mean every word.

Always, with all my heart.`,
  messageTitle: 'A Message Just for You',
  messageBody: `You do not have to be strong today. You do not have to be productive, cheerful, or put-together. You are allowed to simply be a person who is loved. Take a slow breath. You are safe here. And you are so much more appreciated than you realize.`,
  poemTitle: 'The Hidden Star',
  poemBody: `They say the brightest things are easy to find.\nI disagree.\n\nThe most beautiful star I know\nhides behind a pair of eyes\nthat do not believe in their own light.\n\nIt waits for someone to look up.\nIt waits to be named.\nAnd when it finally is,\nthe whole sky leans closer,\nashamed it ever thought\nthe dark was empty.`,
  surpriseTitle: 'A Secret Worth Keeping',
  surpriseBody: `Some surprises are not things you can wrap. This one is a truth I want you to carry in your pocket:

You are allowed to want more for yourself. You are allowed to take up space, to ask for what you need, to be celebrated without shrinking. You are allowed to be soft and still be taken seriously. You are allowed to be happy without waiting for permission.

That is your secret gift. Not a thing. A permission. Use it generously.`,
  finalNote: `If you ever forget how loved you are, come back to this page. These words will not change. They will be here, waiting, like every star that ever kept watch over you.

You are the best thing January ever gave the universe.`,
  privatePhotos: []
};
