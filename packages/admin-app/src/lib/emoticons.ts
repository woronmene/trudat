export const AVAILABLE_EMOTICONS = [
  { id: "smile", name: "😊", description: "Smile" },
  { id: "laugh", name: "😂", description: "Laugh" },
  { id: "heart", name: "❤️", description: "Heart" },
  { id: "thumbsup", name: "👍", description: "Thumbs Up" },
  { id: "thumbsdown", name: "👎", description: "Thumbs Down" },
  { id: "thinking", name: "🤔", description: "Thinking" },
  { id: "clap", name: "👏", description: "Clap" },
  { id: "rocket", name: "🚀", description: "Rocket" },
  { id: "fire", name: "🔥", description: "Fire" },
  { id: "eyes", name: "👀", description: "Eyes" },
] as const;

export type EmoticonId = typeof AVAILABLE_EMOTICONS[number]["id"];

export const getEmoticonById = (id: EmoticonId) => {
  return AVAILABLE_EMOTICONS.find((emoticon) => emoticon.id === id);
}; 