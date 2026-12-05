import ResponsiveImage from '../ResponsiveImage';
import { Component, useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { projects } from '../../data/content';
import ProjectSpotlight from './ProjectSpotlight';
import './Research.css';

class SpotlightErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return <p role="alert">The project media couldn’t load. Close the popup to return to the portfolio.</p>;
    }
    return this.props.children;
  }
}

// Shown on the project cards too, so visitors see what's still underway
const isDevLabel = (label) => label?.toUpperCase() === 'IN DEVELOPMENT';
const isInDevelopment = (project) => [project.status, ...(project.tags || [])].some(isDevLabel);

const visibleProjects = projects.filter((project) => !project.archived);
const projectHash = (project) => `#research/${project.id}`;
const projectFromLocation = () => visibleProjects.find((project) => projectHash(project) === window.location.hash);

function closeProject() {
  if (window.history.state?.openedProject === window.location.hash) {
    window.history.back();
  } else {
    // A shared link can be the first page in this tab.
    window.location.replace('#research');
  }
}

const getStatusClass = (status) => {
  switch (status) {
    case 'PUBLISHED': return 'status-published';
    case 'PREPRINT':
    case 'PREPRINT POSTED': return 'status-preprint';
    case 'STARTUP': return 'status-startup';
    case 'PATENT PENDING': return 'status-patent';
    default: return '';
  }
};

const ProjectBadges = ({ project }) => {
  if (!project.status && !project.tags?.length) return null;

  return (
    <div className="spotlight-badges" role="group" aria-label="Project status and tags">
      {project.status && !isDevLabel(project.status) && (
        <span className={`modal-status ${getStatusClass(project.status)}`}>
          {project.status}
        </span>
      )}
      {project.tags?.filter((tag) => !isDevLabel(tag)).map((tag) => (
        <span key={tag} className="modal-status status-tag">
          {tag}
        </span>
      ))}
      {isInDevelopment(project) && (
        <span className="modal-status status-dev">In Development</span>
      )}
    </div>
  );
};

const ProjectHeader = ({ project, onClose }) => {
  const [expanded, setExpanded] = useState(false);
  const detailsId = `project-details-${project.id}`;

  return (
    <header className="spotlight-header">
      <div className="spotlight-heading">
        <div className="spotlight-identity">
          <h2 id="project-dialog-title">{project.title}</h2>
          <span className="spotlight-year">{project.year}</span>
        </div>
        {project.subtitle && <p className="spotlight-subtitle">{project.subtitle}</p>}
      </div>

      <div className="spotlight-actions">
        <button className="spotlight-details-toggle" aria-expanded={expanded} aria-controls={detailsId}
          onClick={() => setExpanded(!expanded)}>
          Details
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="m2 4 4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
        <button className="spotlight-close" aria-label="Close project" onClick={onClose}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="m6 6 12 12M6 18 18 6" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      </div>

      <ProjectBadges project={project} />

      <div id={detailsId} className="spotlight-details" hidden={!expanded}>
        <div className="modal-description">
          <p>
            {project.description}
            {project.teammates?.length > 0 && (
              <>{' '}<strong>Teammates: {project.teammates.join(', ')}</strong></>
            )}
          </p>

          {project.developmentNotice && (
            <p className="project-development-notice">
              {project.developmentNotice.text}{' '}
              <a href={`mailto:${project.developmentNotice.email}`}>{project.developmentNotice.email}</a>.
            </p>
          )}

          {project.motivation && (
            <div className="modal-motivation">
              <h4>Motivation</h4>
              <ul>
                {project.motivation.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

const Research = () => {
  const [selectedProject, setSelectedProject] = useState(projectFromLocation);
  const [lightboxImage, setLightboxImage] = useState(null);

  useEffect(() => {
    const syncProject = () => {
      setLightboxImage(null);
      setSelectedProject(projectFromLocation());
    };
    window.addEventListener('hashchange', syncProject);
    return () => window.removeEventListener('hashchange', syncProject);
  }, []);

  const openProject = (event, project) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const hash = projectHash(project);
    window.history.pushState({ openedProject: hash }, '', hash);
    setSelectedProject(project);
  };

  // Lock page scroll while the modal is open; Escape closes the topmost layer
  useEffect(() => {
    if (!selectedProject) return;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (lightboxImage) setLightboxImage(null);
      else closeProject();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedProject, lightboxImage]);


  return (
    <section id="research" className="research section">
      <div className="container">
        <div>
          <div className="section-header">
            <h2 className="section-title">My Research Projects</h2>
            <div className="section-line"></div>
          </div>
          <div className="research-hero-image">
            <ResponsiveImage
              src="/assets/img/tractogram3.png"
              sizes="(max-width: 1280px) 90vw, 1200px"
              alt="Tractogram visualization"
              className="tractogram-image"
            />
            <div className="research-image-caption">
              <span className="caption-line"></span>
              <span className="caption-text">Fig. 2</span>
            </div>
          </div>
          <div className="projects-timeline">
            {visibleProjects.map((project) => (
              <a
                key={project.id}
                className="project-card"
                href={projectHash(project)}
                aria-haspopup="dialog"
                onClick={(event) => openProject(event, project)}
              >
                <div className="project-year">
                  <span className="year-bracket">[</span>
                  {project.year}
                  <span className="year-bracket">]</span>
                </div>

                <div className="project-content">
                  <div className="project-header">
                    <h3 className="project-title">{project.title}</h3>
                  </div>
                  <p className="project-subtitle">{project.subtitle}</p>
                </div>

                <div className="project-indicators">
                  {isInDevelopment(project) && (
                    <span className="project-status status-dev" role="img" aria-label="In Development" />
                  )}
                  <svg className="project-arrow" width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M7 17L17 7M17 7H7M17 7V17" stroke="currentColor" strokeWidth="1.5"/>
                  </svg>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Project Modal */}
      <AnimatePresence>
        {selectedProject && (
          <div
            className="project-modal-overlay"
            onClick={closeProject}
          >
            <div
              className={`project-modal${selectedProject.layout === 'spotlight' ? ' is-spotlight' : ''}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-dialog-title"
              onClick={(e) => e.stopPropagation()}
            >
              <ProjectHeader
                key={selectedProject.id}
                project={selectedProject}
                onClose={closeProject}
              />

              {selectedProject.layout === 'spotlight' && (
                <SpotlightErrorBoundary key={selectedProject.id}>
                  <ProjectSpotlight
                    project={selectedProject}
                    onOpenImage={setLightboxImage}
                    blockKeys={!!lightboxImage}
                  />
                </SpotlightErrorBoundary>
              )}

              {selectedProject.layout !== 'spotlight' && selectedProject.images?.length > 0 && (
                <div className="modal-gallery">
                  <h4>Project Gallery</h4>
                  <div className="modal-gallery-grid">
                    {selectedProject.images.map((image, index) => (
                      <div
                        key={index}
                        className="modal-gallery-item"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxImage(image);
                        }}
                      >
                        <ResponsiveImage src={image.src} sizes="300px" maxWidth={640} alt={image.alt} />
                        <span className="gallery-item-caption">Fig. {index + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedProject.layout !== 'spotlight' && (
                <div className="modal-resources">
                  <h4>Resources</h4>
                  <div className="resources-list">
                    {selectedProject.resources.map((resource, index) => (
                      <a
                        key={index}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="resource-link"
                      >
                        <span className="resource-label">{resource.label}</span>
                        {resource.note && (
                          <span className="resource-note">{resource.note}</span>
                        )}
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M7 17L17 7M17 7H7M17 7V17" stroke="currentColor" strokeWidth="1.5"/>
                        </svg>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Image Lightbox */}
      {lightboxImage && (
        <div
          className="lightbox-overlay"
          onClick={() => setLightboxImage(null)}
        >
          <button
            className="lightbox-close"
            onClick={() => setLightboxImage(null)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          </button>
          <ResponsiveImage
            src={lightboxImage.src} loading="eager" sizes="90vw"
            alt={lightboxImage.alt}
            className="lightbox-image"
            draggable="false"
            onClick={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.preventDefault()}
          />
        </div>
      )}
    </section>
  );
};

export default Research;
