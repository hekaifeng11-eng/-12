import MediaStage from '../world/MediaStage';

interface ChapterAirMotionProps {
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

export default function ChapterAirMotion({ project, index, scrollProgress }: ChapterAirMotionProps) {
  return <MediaStage project={project} index={index} scrollProgress={scrollProgress} />;
}
