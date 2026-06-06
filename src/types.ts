export interface Option {
  id: string;
  text: string;
}

export interface QuizQuestion {
  type: string;
  questionText: string;
  options: Option[];
  correctAnswer: string;
  explanation: string;
}

export interface SubtitleSegment {
  time: number;
  char: string;
  text: string;
  emoji: string;
}

export interface Lesson {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  icon: string;
  colorClass: string;
  borderClass: string;
  bgHex: string;
  quizzes: QuizQuestion[];
  subtitles: SubtitleSegment[];
}

export interface ScenePlaybook {
  scene_number: number;
  description: string;
  dialogue: string;
  voice_over: string;
  image_generation_prompt: string;
}

export interface ScriptResponse {
  topic: string;
  scenes: ScenePlaybook[];
}

export interface LeaderboardItem {
  rank: number;
  name: string;
  class: string;
  school: string;
  exp: number;
  emoji: string;
}
