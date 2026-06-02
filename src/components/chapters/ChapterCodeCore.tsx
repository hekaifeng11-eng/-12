import MediaStage from '../world/MediaStage';

interface ChapterCodeCoreProps {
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

export default function ChapterCodeCore({ project, index, scrollProgress }: ChapterCodeCoreProps) {
  return <MediaStage project={project} index={index} scrollProgress={scrollProgress} />;
}
