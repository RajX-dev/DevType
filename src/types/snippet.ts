export type LanguageId = 'cpp' | 'java' | 'c' | 'python' | 'typescript';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type SnippetCategory =
  | 'Fundamentals'
  | 'Sorting'
  | 'Searching'
  | 'Recursion'
  | 'Data Structures'
  | 'Algorithms';

export interface LogicStep {
  title: string;
  detail: string;
  lines?: [number, number];
}

export interface ResourceLink {
  label: string;
  url: string;
  kind: 'docs' | 'visualizer' | 'guide';
}

export interface CodeSnippet {
  id: string;
  title: string;
  language: LanguageId;
  difficulty: Difficulty;
  category: SnippetCategory;
  complexity: {
    time: string;
    space: string;
  };
  summary: string;
  logicSteps: LogicStep[];
  keyTakeaways: string[];
  pitfalls: string[];
  resources: ResourceLink[];
  code: string;
}

export interface LanguageOption {
  id: LanguageId;
  label: string;
  prismLanguage: string;
  extension: string;
}
