'use client';

import { useState } from 'react';

type TabKey = 'indian' | 'global';

interface ExamCard {
  title: string;
  format: string;
  description: string;
  dimensions: string;
  fileSize: string;
}

const indianExams: ExamCard[] = [
  {
    title: 'UPSC CSE',
    format: 'JPG',
    description: 'Square portrait, clear face with 75% frame coverage.',
    dimensions: '350 × 350 px min',
    fileSize: '20 – 300 KB',
  },
  {
    title: 'SSC CGL & CHSL',
    format: 'JPG',
    description: 'Standard 3.5 × 4.5 cm vertical crop without spectacles.',
    dimensions: '413 × 531 px',
    fileSize: '20 – 50 KB',
  },
  {
    title: 'NEET UG',
    format: 'JPG',
    description: 'Passport size photo on white background with name & date.',
    dimensions: '200 × 230 px',
    fileSize: '10 – 200 KB',
  },
  {
    title: 'GATE & JAM',
    format: 'JPG',
    description: '3:4 aspect ratio portrait with bright, even lighting.',
    dimensions: '480 × 640 px max',
    fileSize: '5 – 200 KB',
  },
];

const globalExams: ExamCard[] = [
  {
    title: 'GRE (ETS)',
    format: 'JPG',
    description: 'Color portrait matching your government-issued passport.',
    dimensions: '240 × 320 px',
    fileSize: 'Under 500 KB',
  },
  {
    title: 'IELTS',
    format: 'JPG / PNG',
    description: '35 × 45 mm passport style taken within the last 6 months.',
    dimensions: '413 × 531 px',
    fileSize: 'Under 2 MB',
  },
  {
    title: 'US Visa (DS-160)',
    format: 'JPG',
    description: 'Strict 1:1 square photo on plain white background.',
    dimensions: '600 × 600 px',
    fileSize: 'Under 240 KB',
  },
  {
    title: 'Schengen Visa',
    format: 'JPG',
    description: 'Neutral expression, no shadows behind head or ears.',
    dimensions: '413 × 531 px',
    fileSize: 'Under 1 MB',
  },
];

function ExamCardComponent({ exam }: { exam: ExamCard }) {
  return (
    <article className="bg-light-surface-container-low p-6 rounded-sm flex flex-col justify-between gap-6 h-full">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-title text-title-lg text-light-on-surface">{exam.title}</h3>
          <span className="font-label text-label-sm bg-light-secondary-container text-light-on-secondary-container px-2.5 py-1 rounded-full">
            {exam.format}
          </span>
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant">{exam.description}</p>
      </div>
      <div className="flex flex-col gap-1 pt-2">
        <span className="font-mono text-mono-md text-light-primary tabular-nums">{exam.dimensions}</span>
        <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{exam.fileSize}</span>
      </div>
    </article>
  );
}

function TabPanel({ active, children }: { active: boolean; children: React.ReactNode }) {
  if (!active) return null;
  return <div role="tabpanel" tabIndex={0} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">{children}</div>;
}

export default function ExamPresets() {
  const [activeTab, setActiveTab] = useState<TabKey>('indian');

  return (
    <section id="exam-presets" className="w-full bg-light-surface py-16 md:py-20">
      <div className="max-w-6xl mx-auto px-6 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl flex flex-col gap-3">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
              Built-in exam requirements
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Switch between Indian competitive exams and global tests or visas.
            </p>
          </div>

          <div role="tablist" aria-label="Exam categories" className="inline-flex bg-light-surface-container p-1.5 rounded-full gap-2">
            <button
              role="tab"
              id="tab-indian"
              aria-selected={activeTab === 'indian'}
              aria-controls="panel-indian"
              tabIndex={activeTab === 'indian' ? 0 : -1}
              onClick={() => setActiveTab('indian')}
              className={`px-6 py-3 rounded-full font-label text-label-lg transition-colors duration-tab-switch ease-tab-switch cursor-pointer ${
                activeTab === 'indian'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-high'
              }`}
            >
              Indian Exams
            </button>
            <button
              role="tab"
              id="tab-global"
              aria-selected={activeTab === 'global'}
              aria-controls="panel-global"
              tabIndex={activeTab === 'global' ? 0 : -1}
              onClick={() => setActiveTab('global')}
              className={`px-6 py-3 rounded-full font-label text-label-lg transition-colors duration-tab-switch ease-tab-switch cursor-pointer ${
                activeTab === 'global'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-high'
              }`}
            >
              Global Tests &amp; Visas
            </button>
          </div>
        </div>

        <TabPanel active={activeTab === 'indian'}>
          {indianExams.map((exam, index) => (
            <ExamCardComponent key={index} exam={exam} />
          ))}
        </TabPanel>

        <TabPanel active={activeTab === 'global'}>
          {globalExams.map((exam, index) => (
            <ExamCardComponent key={index} exam={exam} />
          ))}
        </TabPanel>
      </div>
    </section>
  );
}