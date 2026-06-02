import { forwardRef } from 'react';
import profile from '../../data/profile';

const TextLayer = forwardRef<HTMLDivElement>(function TextLayer(_, ref) {
  const { name, role, bio, avatar, social, projects, skills, contact } = profile;

  return (
    <div ref={ref} className="editorial-scroll">
      {/* Hero */}
      <section className="hero-chapter stage-chapter" data-station-caption data-chapter="hero">
        <div className="hero-caption station-caption">
          <div className="hero-lockup">
            <div className="hero-portrait">
              <img src={avatar} alt={name} loading="eager" />
            </div>
            <div>
              <p className="hero-kicker">{role}</p>
              <h1 data-split-title>{name}</h1>
            </div>
          </div>
          <p className="chapter-body">{bio}</p>
          <div className="chapter-meta">
            <span>{social.xiaohongshu}</span>
            <br />
            <span>{social.netease}</span>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="stage-chapter" data-station-caption data-chapter="about">
        <div className="about-caption station-caption" style={{ '--accent': 'var(--theme-energy)' } as React.CSSProperties}>
          <p className="chapter-eyebrow">About</p>
          <h2 data-split-title>方法论</h2>
          <p className="chapter-body">
            非科班出身，靠自学建立完整的 AI 视频创作体系。{'\n'}
            持续追踪 GPTImage2、可灵、Runway 等模型迭代，第一时间验证并落地到新工作流。{'\n'}
            擅长将复杂 AI 工具链拆解为可复用的 ComfyUI / Runninghub 工作流，降低创作门槛。
          </p>
          <div className="scroll-event">
            追踪模型 → 快速验证 → 工作流封装 → 内容输出
          </div>
        </div>
      </section>

      {/* Projects */}
      {projects.map((project, index) => (
        <section
          key={project.slug}
          className={`lab-section stage-chapter ${index % 2 === 0 ? 'caption-left' : 'caption-right'}`}
          data-station-caption
          data-chapter={project.slug}
          style={{
            '--accent': project.palette.energy,
            '--chapter-surface': project.palette.surface,
            '--chapter-ink': project.palette.ink,
            '--chapter-scan': project.palette.scan,
            '--chapter-warning': project.palette.warning,
          } as React.CSSProperties}
        >
          <div className="project-caption station-caption">
            <p className="project-index">Project {String(index + 1).padStart(2, '0')}</p>
            <h2 data-split-title>{project.title}</h2>
            <p className="chapter-body">{project.subtitle}</p>
            <div className="chapter-meta">
              <span>技术栈：{project.palette.energy} / {project.palette.scan}</span>
            </div>
          </div>
          <div className="lab-art-slot" data-station-line-node>
            <img src={project.image} alt={project.title} loading="lazy" />
          </div>
        </section>
      ))}

      {/* Skills */}
      <section className="stage-chapter" data-station-caption data-chapter="skills">
        <div className="skills-caption station-caption" style={{ '--accent': 'var(--theme-scan)' } as React.CSSProperties}>
          <p className="chapter-eyebrow">Skills</p>
          <h2 data-split-title>技术栈</h2>
          <div className="skill-rail">
            {skills.map((group) => (
              <div className="skill-rail-group" key={group.category}>
                <span>{group.category}</span>
                <div>
                  {group.items.map((item) => (
                    <b key={item}>{item}</b>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="stage-chapter" data-station-caption data-chapter="contact">
        <div className="contact-caption station-caption" style={{ '--accent': 'var(--theme-energy)' } as React.CSSProperties}>
          <p className="chapter-eyebrow">Contact</p>
          <h2 data-split-title>联系</h2>
          <p className="chapter-body">
            欢迎交流 AI 视频创作、工作流设计、Vibecoding 经验。
          </p>
          <div className="contact-actions">
            <span className="stage-link">{contact.xiaohongshu}</span>
            <span className="stage-link">{contact.netease}</span>
          </div>
        </div>
      </section>
    </div>
  );
});

export default TextLayer;
