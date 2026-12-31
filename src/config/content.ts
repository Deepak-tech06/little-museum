export interface PhotoMemory {
  src: string;
  title: string;
  caption?: string;
}

export interface TimelineMemory {
  id: string;
  label: string;
  date: string;
  src: string;
  story: string;
}

export interface MuseumContent {
  senderName: string;
  recipientName: string;
  openingLine: string;
  cupidSuccessLine: string;
  loveNoteLead: string;
  loveNoteScript: string;
  loveNoteSubline: string;
  treeLines: string[];
  roseMessageTitle: string;
  roseMessageSubline: string;
  photoWallCaption: string;
  doorNamePlate: string;
  doorWelcome: string;
  photos: PhotoMemory[];
  timeline: TimelineMemory[];
  letter: string[];
  voiceNote: string;
  backgroundMusic: string;
  promises: string[];
  reasons: string[];
  finaleMessage: string;
  replyPhone: string;
  replyPrefill: string;
}

export const content: MuseumContent = {
  senderName: "mickey",
  recipientName: "bangaraaa...",
  openingLine: "kandaa… this was made for you",
  cupidSuccessLine: "Still you. Every time.",
  loveNoteLead: "this one is for you…",
  loveNoteScript: "I Love You",
  loveNoteSubline: "More than yesterday, less than tomorrow.",
  treeLines: [
    "Every little moment with you",
    "grew into something I never expected.",
    "Come see what we built.",
  ],
  roseMessageTitle: "From me to you.",
  roseMessageSubline: "A tiny walk through our favourite memories.",
  photoWallCaption: "See what mickey built for you",
  doorNamePlate: "The Museum of bangaraaa.... One visitor only.",
  doorWelcome: "Come in, kandaa.",
  photos: [
    { src: "/media/1.jpg", title: "Our first trip", caption: "Still my favourite view." },
    { src: "/media/2.jpg", title: "Golden hour walk", caption: "When time slowed down." },
    { src: "/media/3.jpg", title: "Coffee & rain", caption: "Two cups, one umbrella." },
    { src: "/media/4.jpg", title: "Late night laughs", caption: "My cheeks still hurt." },
    { src: "/media/5.jpg", title: "Sunday morning", caption: "Nowhere else to be." },
    { src: "/media/6.jpg", title: "That spontaneous drive", caption: "Wrong turn, best memory." },
    { src: "/media/7.jpg", title: "Under the lights", caption: "You made the night glow." },
    { src: "/media/8.jpg", title: "Us, always", caption: "Just getting started." },
  ],
  timeline: [
    {
      id: "first-chat",
      label: "First chat",
      date: "Chapter 01",
      src: "/media/1.jpg",
      story: "One casual message that turned into hours we didn't notice passing.",
    },
    {
      id: "first-date",
      label: "First date",
      date: "Chapter 02",
      src: "/media/2.jpg",
      story: "Nervous smiles, warm drinks, and wishing the evening wouldn't end.",
    },
    {
      id: "favourite-trip",
      label: "Favourite trip",
      date: "Chapter 03",
      src: "/media/3.jpg",
      story: "Getting lost on purpose and finding our favourite little corner.",
    },
  ],
  letter: [
    "Hey love,",
    "I wanted to make you a quiet little place that belongs only to us.",
    "Thank you for every laugh, every patient moment, and every ordinary day you somehow turn into my favourite memory.",
    "No matter how busy life gets, it's still you. Every time.",
  ],
  voiceNote: "/media/voice.mp3",
  backgroundMusic: "/media/music.mp3",
  promises: [
    "Never sleep on a fight",
    "Always save you the last bite",
    "Celebrate the tiny wins together",
    "Keep making time for slow Saturdays & Sundays",
    "Choose you, every single day",
  ],
  reasons: [
    "The way you laugh before you finish a joke",
    "How safe everything feels when you're near",
    "Your kindness when nobody is watching",
    "The little faces you make when you're thinking",
    "How you turn ordinary errands into adventures",
    "Because home is wherever you are",
  ],
  finaleMessage: "Thank you for walking through our little museum. Here's to every room we haven't built yet.",
  replyPhone: "",
  replyPrefill: "I just finished walking through our Little Museum of Us!",
};
