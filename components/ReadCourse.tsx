'use client';

// components/ReadCourse.tsx
//
// THE WHOLE COURSE, AS SOMEBODY WOULD ACTUALLY READ IT.
//
// "now I need to see it and make it polish with graphic design."
//
// Until this, a course could only be read one lesson at a time, through
// the editor it was written in - which tells you whether a lesson exists
// and nothing at all about whether the course is any good. Those are
// different questions. A course is judged the way a book is: cover, what
// is in it, then straight through.
//
// SO THIS IS A DOCUMENT, NOT A SCREEN.
//
// One column at a readable measure, a cover that says what it is, a
// contents page you can jump from, and every lesson in order with its
// number. Printing it gives a workbook, which is the thing he sells, so
// the print rules are here rather than left to the browser's defaults.

import { useMemo } from 'react';
import { T } from '@/lib/tokens';
import { Btn } from './kit';
import { Row } from './parts';
import { LessonView } from './Lesson';
import { minutesOf } from '@/lib/blocks';
import type { Course, Lesson, Module } from '@/lib/courses';

/** A line of text is read comfortably at about this width and badly at
 *  any other. The one measurement in here that is not a preference. */
const MEASURE = '72ch';

function Cover({ course, modules, lessons }: {
  course: Course; modules: Module[]; lessons: Lesson[];
}) {
  const written = lessons.filter((l) => l.blocks.length > 0);
  const minutes = written.reduce((n, l) => n + minutesOf(l.blocks), 0);

  return (
    <header style={{
      borderBottom: `1px solid ${T.line}`,
      paddingBottom: 34, marginBottom: 40,
    }}>
      {course.cover_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={course.cover_url}
          alt=""
          style={{
            width: '100%', maxWidth: 520, aspectRatio: '16 / 9', objectFit: 'cover',
            borderRadius: 16, border: `1px solid ${T.line}`, display: 'block',
            marginBottom: 28,
          }}
        />
      ) : null}

      <div style={{
        fontSize: 12, fontWeight: 700, letterSpacing: '0.18em',
        color: T.gold, textTransform: 'uppercase', marginBottom: 14,
      }}>
        A course
      </div>

      <h1 style={{
        fontSize: 46, fontWeight: 800, letterSpacing: '-0.035em',
        lineHeight: 1.05, color: T.text, margin: '0 0 18px',
      }}>
        {course.title}
      </h1>

      <p style={{
        fontSize: 17, lineHeight: 1.7, color: T.textMuted,
        margin: '0 0 22px', maxWidth: '58ch',
      }}>
        {course.description.replace(/^#+\s*/gm, '').split('\n').filter(Boolean)[0] || ''}
      </p>

      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: 14, color: T.textDim }}>
        <span>{modules.length} {modules.length === 1 ? 'module' : 'modules'}</span>
        <span>{lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}</span>
        {minutes ? <span>about {minutes} {minutes === 1 ? 'minute' : 'minutes'} of reading</span> : null}
        {course.source_name ? <span>from {course.source_name}</span> : null}
      </div>
    </header>
  );
}

export default function ReadCourse({ course, modules, lessons, onBack }: {
  course: Course;
  modules: Module[];
  lessons: Lesson[];
  onBack: () => void;
}) {
  /* Lessons belong to modules, and the order on screen is the order they
   * were put in - not the order the database happened to return them. */
  const byModule = useMemo(() => modules.map((m) => ({
    module: m,
    lessons: lessons
      .filter((l) => l.module_id === m.id)
      .sort((a, b) => a.sort_order - b.sort_order),
  })), [modules, lessons]);

  const empty = lessons.every((l) => l.blocks.length === 0);

  return (
    <>
      {/* PRINTING IS A FEATURE, NOT AN ACCIDENT.
        * The workbook is the thing that gets sold, and a browser left to
        * its own devices prints a dark screen on white paper. */}
      <style>{`
        @media print {
          body { background: #fff !important; }
          .no-print { display: none !important; }
          .course-read, .course-read * {
            color: #111 !important;
            background: transparent !important;
            border-color: #ccc !important;
          }
          .course-read h1, .course-read h2, .course-read h3 { page-break-after: avoid; }
          .course-read section { page-break-inside: avoid; }
        }
      `}</style>

      <div className="no-print">
        <Row>
          <Btn kind="quiet" onClick={onBack}>Back to the course</Btn>
          <Btn onClick={() => window.print()}>Print it, or save a PDF</Btn>
        </Row>
      </div>

      <div className="course-read" style={{ maxWidth: MEASURE, margin: '26px auto 0' }}>
        <Cover course={course} modules={modules} lessons={lessons} />

        {empty ? (
          <p style={{ fontSize: 16, color: T.textMuted, lineHeight: 1.7 }}>
            Nothing is written in it yet. Open a lesson and press Write it for
            me, or bring in the document it came from.
          </p>
        ) : null}

        {/* ---------------------------------------------------- contents */}
        {byModule.length > 1 ? (
          <nav style={{ marginBottom: 46 }}>
            <div style={{
              fontSize: 12, fontWeight: 700, letterSpacing: '0.18em',
              color: T.textDim, textTransform: 'uppercase', marginBottom: 16,
            }}>
              What is in it
            </div>
            {byModule.map(({ module: m, lessons: ls }, i) => (
              <div key={m.id} style={{ marginBottom: 14 }}>
                <a
                  href={`#module-${m.id}`}
                  style={{
                    fontSize: 17, fontWeight: 700, color: T.text,
                    textDecoration: 'none', letterSpacing: '-0.01em',
                  }}
                >
                  <span style={{ color: T.gold }}>{i + 1}.</span> {m.title}
                </a>
                <div style={{ fontSize: 14, color: T.textDim, marginTop: 4, paddingLeft: 22 }}>
                  {ls.map((l) => l.title).join(' · ')}
                </div>
              </div>
            ))}
          </nav>
        ) : null}

        {/* ------------------------------------------------- the course */}
        {byModule.map(({ module: m, lessons: ls }, mi) => (
          <section key={m.id} id={`module-${m.id}`} style={{ marginBottom: 56 }}>
            <div style={{
              fontSize: 12, fontWeight: 700, letterSpacing: '0.18em',
              color: T.gold, textTransform: 'uppercase', marginBottom: 10,
            }}>
              Module {mi + 1}
            </div>
            <h2 style={{
              fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em',
              lineHeight: 1.12, color: T.text, margin: '0 0 10px',
            }}>
              {m.title}
            </h2>
            {m.summary ? (
              <p style={{ fontSize: 16, lineHeight: 1.7, color: T.textMuted, margin: '0 0 30px', maxWidth: '58ch' }}>
                {m.summary}
              </p>
            ) : <div style={{ height: 18 }} />}

            {ls.map((l, li) => (
              <article key={l.id} style={{
                borderTop: `1px solid ${T.lineSoft}`,
                paddingTop: 28, marginTop: 28,
              }}>
                <div style={{ fontSize: 13, color: T.textDim, fontWeight: 700, marginBottom: 6 }}>
                  {mi + 1}.{li + 1}
                </div>
                <h3 style={{
                  fontSize: 25, fontWeight: 800, letterSpacing: '-0.02em',
                  lineHeight: 1.2, color: T.text, margin: '0 0 8px',
                }}>
                  {l.title}
                </h3>
                {l.summary ? (
                  <p style={{ fontSize: 15, lineHeight: 1.65, color: T.textDim, margin: '0 0 20px', fontStyle: 'italic' }}>
                    {l.summary}
                  </p>
                ) : null}
                {l.blocks.length ? (
                  <LessonView blocks={l.blocks} />
                ) : (
                  <p className="no-print" style={{ fontSize: 15, color: T.textDim, fontStyle: 'italic' }}>
                    Not written yet.
                  </p>
                )}
              </article>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
