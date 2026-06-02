import MediaStage from '../world/MediaStage';

interface ChapterAssetMatrixProps {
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

export default function ChapterAssetMatrix({ project, index, scrollProgress }: ChapterAssetMatrixProps) {
  return <MediaStage project={project} index={index} scrollProgress={scrollProgress} />;
}
