export interface QuestionItem {
  ask: string;
  yes: string;
  no: string[];
}

export const LETTER_PARAGRAPHS: string[] = [
  "i've been trying to figure out how to start this, because every first line feels too small for what i actually mean. so i'll just be honest with you.",
  "i know your favorite color is dark forest green, so i made you a literal dark forest green. i filled it with trees and fireflies, and i put a bunny right in the middle, because that's my favorite animal. i liked the idea of having something you love and something i love together in one place. it may be a small thing, but i was thinking of you while making it.",
  "and the song i chose to play behind all of this is intertwine by over october. i picked it because i can't describe what i feel for you well enough with words. i could keep writing and still feel like i left something out, so i'm letting the song hold the parts i can't say. even the title feels right, because somewhere along the way my life got intertwined with yours, and i don't want it any other way.",
  "mazi, i really love you. i mean it on the good days, on the boring days, and even on the days when we're both tired and a little hard to deal with. loving you has become one of my favorite things about my life.",
  "i appreciate you too, and i don't think i say that enough. i appreciate your patience, the time you give me, and the way you stay. i appreciate the little things you do, even the ones you probably think i don't notice. i do notice them, and i keep them with me.",
  "then there's the other side of us, the one i love just as much. with you i have my baby, but i also have my kaasaran, my tropa x kabardagulan. i can be soft with you one minute and be teasing you the next. we can be sweet, then completely chaotic, and i never feel like i have to be someone else. that's rare, and i know how lucky i am to have it with you.",
  "thank you for loving me in every way that seemed impossible. there were things i didn't think were for me, like being understood, being chosen even when i'm not at my best, and feeling safe enough to just be myself. then you came along, mazi, and made all of that feel real.",
  "i can't promise that i'll never annoy you. honestly, i'm almost sure i will. but i can promise that i'll keep choosing you, keep taking care of you, and keep finding ways to make you feel as loved as you make me feel.",
  "so when the day gets heavy, or when you start doubting yourself, come back to this. you are loved, you are appreciated, and you are never too much for me.",
  "i love you so much, my baby. today, tomorrow, and on all the days we haven't reached yet."
];

export const REASONS: string[] = [
  "your laugh. I could hear it all day.",
  "the way you care about little things.",
  "your sleepy voice.",
  "you make ordinary days feel soft. and i love it so much bab.",
  "you keep going, even when you're tired, or hungry.",
  "I can be my makulit self with you without ever trying to hold back.",
  "you're you. that's the best one."
];

export const HELLOS: string[] = [
  "kyot as ever, bab.",
  "dont pressure yourself over little things.",
  "Someone here misses you so muchh.",
  "Drink some water, okay?",
  "You look extra cute today.",
  "Stroke my head. I like that."
];

export const QUESTIONS: QuestionItem[] = [
  {
    ask: 'Did you miss me today?',
    yes: 'I missed you more.',
    no: [
      'Not even a little? I thought about you all day.',
      'But I saved a story just to tell you.',
      'But my hugs have been waiting since morning.',
      'The bunny does not believe you. Try again?'
    ]
  },
  {
    ask: 'Am I your favorite person?',
    yes: "I knew it! You're mine too.",
    no: [
      "But you're my favorite. That's unfair!",
      "I'd give you the last bite of my food.",
      'I listen to all your stories, even the long ones.',
      'Who else will remind you to eat and drink water?'
    ]
  },
  {
    ask: 'Do you love me?',
    yes: 'I love you so much more bab, you know that.',
    no: [
      'But I love you so much. Check your answer again.',
      'But who will say good morning to you first?',
      "I'd choose you again, every single day.",
      'The bunny practiced this all night. Please say yes?'
    ]
  }
];
