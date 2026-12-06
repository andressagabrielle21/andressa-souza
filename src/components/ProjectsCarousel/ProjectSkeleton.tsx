export function ProjectSkeleton({ label }: { label: string }) {
  return (
    <div className="project-stage" role="status">
      <span className="sr-only">{label}</span>
      <div className="project-skeletons" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </div>
  )
}
