import MediaStage from '../world/MediaStage';

interface ChapterSwapAlignProps {
  project: {
    slug: string;
    title: string;
    image: string;
    video?: string;
    palette: Record<string, string>;
  };
  index: number;
  scrollProgress: number;
}

export default function ChapterSwapAlign({ project, index, scrollProgress }: ChapterSwapAlignProps) {
  return <MediaStage project={project} index={index} scrollProgress={scrollProgress} />;
}
