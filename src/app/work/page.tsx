import { PageWrapper } from "@/components/layout/PageWrapper/PageWrapper";
import { ProjectGrid } from "@/components/home/ProjectGrid/ProjectGrid";
import { SectionLabel } from "@/components/ui/SectionLabel/SectionLabel";
import { getProjects } from "@/lib/mdx";
import styles from "./page.module.css";

export const metadata = {
  title: "Work",
};

export default function WorkPage() {
  const projects = getProjects();
  const projects_work = projects.filter((project) => {
    return project.type === 'case-study';
  });
  const projects_show = projects.filter((project) => {
    return project.type === 'showcase';
  });

  return (
    <PageWrapper>
      <SectionLabel>Work</SectionLabel>
      <div className={styles.intro}>
        <h1 className={styles.heading}>Selected Work</h1>
        <p className={styles.body}>
          Client work with a focus on specific problems.
        </p>
      </div>
      <ProjectGrid projects={projects_work} />
      <div className={styles.intro}>
        <h2 className={styles.heading}>Other Things</h2>
        <p className={styles.body}>
          Vibe codes and miscellany
        </p>
      </div>
      <ProjectGrid projects={projects_show} />
    </PageWrapper>
  );
}
