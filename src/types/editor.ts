export interface BackgroundImage {
  src: string;
  width: number;
  height: number;
  file: File;
}

export interface TextLayer {
  id: string;
  text: string;
  x: number;
  y: number;
  rotation: number;
  fontSize: number;
  fontFamily: string;
  fontWeight: string;
  fontStyle: string;
  color: string;
  opacity: number;
  textAlign: 'left' | 'center' | 'right';
  lineHeight: number;
  letterSpacing: number;
}

export interface GoogleFont {
  family: string;
  variants: string[];
  category: string;
}

export interface EditorState {
  backgroundImage: BackgroundImage | null;
  textLayers: TextLayer[];
  availableFonts: GoogleFont[];
} 