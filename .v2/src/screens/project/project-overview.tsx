import { ChapterBars } from './chapter-bars';
import {
  books,
  type Chapter,
  completeCount,
  isAssigned,
  isStalled,
  type Member,
  passagesOf,
  percent,
} from './data';
import { TeamRail } from './team-rail';
import { WorkSummary } from './work-summary';

/** The chapter the review example opens in. */
export const REVIEW_CHAPTER = 'mar-14';

/** A book's row: a column per chapter, how much is done, and what it's waiting on. */
function BookRow({
  book,
  chapters,
  onOpen,
}: {
  book: string;
  chapters: Chapter[];
  onOpen: () => void;
}) {
  const passages = passagesOf(chapters).length;
  const complete = completeCount(chapters);
  const done = chapters.filter(chapter => chapter.status === 'complete').length;
  const unassigned = chapters.filter(chapter => !isAssigned(chapter)).length;
  const stalled = chapters.filter(isStalled).length;

  const [status, danger] =
    stalled > 0
      ? [`${stalled} gone quiet`, true]
      : unassigned === chapters.length
        ? ['No chapters assigned yet', false]
        : unassigned > 0
          ? [`${unassigned} not assigned`, false]
          : [`${done} of ${chapters.length} chapters complete`, false];

  return (
    <button
      className='grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 rounded-box px-3 py-3 text-start outline-none hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink sm:grid-cols-[9rem_1fr_9rem]'
      type='button'
      onClick={onOpen}
    >
      <span className='flex flex-col'>
        <span className='text-title'>{book}</span>
        <span className='text-meta text-fg-secondary'>
          {chapters.length} chapters · {passages} passages
        </span>
      </span>
      <ChapterBars
        className='col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto'
        chapters={chapters}
        label={`${book}, a column per chapter by stage`}
      />
      <span className='flex flex-col items-end text-end'>
        <span className='text-title tabular-nums'>{percent(complete, passages)}%</span>
        <span
          className={danger ? 'text-meta text-tone-ink' : 'text-meta text-fg-secondary'}
          data-tone={danger ? 'danger' : undefined}
        >
          {status}
        </span>
      </span>
    </button>
  );
}

export function ProjectOverview({
  chapters,
  team,
  onBook,
  onManageTeam,
}: {
  chapters: Chapter[];
  team: Member[];
  onBook: (book: string) => void;
  onManageTeam: () => void;
}) {
  return (
    <div className='grid gap-10 xl:grid-cols-[1fr_20rem]'>
      <div className='flex min-w-0 flex-col gap-10'>
        <WorkSummary chapters={chapters} />
        <section className='flex flex-col gap-2'>
          <h2 className='flex items-baseline gap-2'>
            <span className='text-title'>Books</span>
            <span className='text-body-sm text-fg-secondary'>A column per chapter</span>
          </h2>
          <div className='-mx-3 flex flex-col'>
            {books.map(book => (
              <BookRow
                key={book}
                book={book}
                chapters={chapters.filter(chapter => chapter.book === book)}
                onOpen={() => onBook(book)}
              />
            ))}
          </div>
        </section>
      </div>
      <TeamRail chapters={chapters} team={team} onManage={onManageTeam} />
    </div>
  );
}
