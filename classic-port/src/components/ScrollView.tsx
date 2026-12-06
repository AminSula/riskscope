import { useState } from 'react';
import type { AssessmentEngine } from '../hooks/useAssessment';
import { unansweredProfileFields } from '../models/profile-field';
import { ProgressBar } from './ProgressBar';
import { Mascot, type MascotMood } from './Mascot';
import { ProfileQuestions } from './ProfileQuestions';
import { QuestionCard } from './QuestionCard';
import { OptionTile } from './OptionTile';
import { NumberInput } from './NumberInput';

const PROFILE_HELPER = "Shared across every assessment — you won't be asked again.";

/**
 * Editing mode once an assessment has been calculated: every question on one page, live result.
 *
 * Angular: this markup was copy-pasted into each of the four disease templates. Here it's written once.
 */
export function ScrollView({ engine, mascotMood }: { engine: AssessmentEngine; mascotMood: MascotMood }) {
  const { config, form } = engine;

  // FIX vs Angular: snapshot of the profile fields that are still unanswered when this view opens.
  // Angular recomputed it live, so a profile card disappeared mid-typing and every question number
  // below it shifted. The lazy initializer runs once per mount, so the list stays put while you edit.
  const [profileFields] = useState(() => unansweredProfileFields(engine.profile, config.profileFields));
  const numberFields = config.numberFields ?? [];

  return (
    <>
      <div className="progress-row">
        <ProgressBar answered={engine.answeredCount} total={engine.totalCount} />
        <Mascot mood={mascotMood} size={52} />
      </div>

      <ProfileQuestions fields={profileFields} helper={PROFILE_HELPER} />

      {config.questions.map((q, i) => (
        <QuestionCard
          key={q.field}
          number={profileFields.length + i + 1}
          prompt={q.prompt}
          helper={q.helper}
          icon={q.icon}
          answered={engine.isAnswered(q.field)}
        >
          {q.options.map((opt) => (
            <OptionTile
              key={opt.value}
              label={opt.label}
              points={opt.points}
              selected={form[q.field] === opt.value}
              onSelect={() => engine.setField(q.field, opt.value)}
            />
          ))}
        </QuestionCard>
      ))}

      {numberFields.map((nf, i) => {
        const value = form[nf.field];
        return (
          <QuestionCard
            key={nf.field}
            number={profileFields.length + config.questions.length + i + 1}
            prompt={nf.prompt}
            helper={nf.helper}
            icon={nf.icon}
            answered={engine.isAnswered(nf.field)}
          >
            <div className="measurement-row">
              <NumberInput
                value={typeof value === 'number' ? value : null}
                onChange={(v) => engine.setField(nf.field, v)}
                placeholder={nf.placeholder}
                range={nf.range}
              />
              {/* FIX vs Angular: the old hint said points are calculated "once you calculate",
                  but in this mode the result already updates live. */}
              <span className="measurement-readout">Your result updates as soon as you change this.</span>
            </div>
          </QuestionCard>
        );
      })}
    </>
  );
}
