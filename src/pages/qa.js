import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import ComputerWindow from '../components/general/ComputerWindowComponent';
import QASearchBar from '../components/general/qa-forum/QASearchBar';
import QAPostBox from '../components/general/qa-forum/QAPostBox';
import QAStatusPills from '../components/general/qa-forum/QAStatusPills';
import QuestionCard from '../components/general/qa-forum/QuestionCard';
import QuestionModal from '../components/general/qa-forum/QuestionModal';
import styles from '@/styles/pages/QA.module.css';
import { toastError } from '../utils/toast';

// TODO: replace with the real route (check the backend repo / main branch).
// Left as the same placeholder that was in PR #591 so nothing else changes.
const TOXICITY_ENDPOINT =
  'https://main-api.illinoiswcs.org/<toxicity-endpoint>';

export default function QA() {
  const [questionText, setQuestionText] = useState('');
  const [answerTexts, setAnswerTexts] = useState({});
  const [netIds, setNetIds] = useState({});
  const [loadingState, setLoadingState] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answered, setAnswered] = useState(true);
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const recommendationsRef = useRef(null);

  const postPendingAnswer = async (questionID, text, nid, timestamp, token) => {
    setLoadingState(questionID);
    try {
      const response = await fetch(
        'https://main-api.illinoiswcs.org/post-answer',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: text,
            netid: nid,
            questionID,
            authenticated: true,
            token,
            timestamp,
          }),
        },
      );

      let answerData;
      try {
        answerData = await response.json();
      } catch {
        answerData = null;
      }

      if (!response.ok) {
        toastError(
          answerData?.error || 'Failed to post answer. Please try again.',
        );
        return;
      }
      try {
        const question = questions.find((q) => q.QuestionID === questionID);
        if (!question) return;

        const alreadyAnswered = question.Answered;
        if (!alreadyAnswered) {
          await fetch(
            `https://main-api.illinoiswcs.org/update-question-answered/${questionID}`,
            {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: null,
            },
          );
        }
      } catch {
        // The answer already posted; failing to flip the Answered flag is
        // non-fatal, so carry on and refresh the list below.
      }

      const refreshResponse = await fetch(
        'https://main-api.illinoiswcs.org/qas',
      );
      if (refreshResponse.ok) {
        const refreshedQuestions = await refreshResponse.json();
        setQuestions(refreshedQuestions || []);
      }

      toast.dismiss();
      toast.success('Answer posted successfully!');

      // show the question (now with its answer) in the modal
      setAnswered(true);
      setSelectedId(questionID);
    } catch (error) {
      toastError('There was an error posting your answer. Please try again.');
    } finally {
      setLoadingState(null);
    }
  };

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await fetch('https://main-api.illinoiswcs.org/qas');
        if (response.ok) {
          const data = await response.json();
          setQuestions(data || []);
        }
      } catch (error) {
        toastError('Error fetching questions. Please try again.');
      } finally {
        setQuestionsLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  useEffect(() => {
    if (questionsLoading) return;

    const urlParams = new URLSearchParams(window.location.search);
    const postAnswer = urlParams.get('postAnswer');
    const token = urlParams.get('token');

    if (postAnswer === 'true' && token) {
      window.history.replaceState({}, '', window.location.pathname);

      const pending = sessionStorage.getItem('pendingAnswer');
      if (pending) {
        const { questionID, text, nid, timestamp } = JSON.parse(pending);
        sessionStorage.removeItem('pendingAnswer');
        toast.info('Posting your answer...');
        postPendingAnswer(questionID, text, nid, timestamp, token).catch(() => {
          toastError(
            'There was an error posting your answer. Please try again.',
          );
        });
      }
    }
    // Runs once, right after the questions load. Adding postPendingAnswer
    // would re-run it every render since the function is recreated each time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionsLoading]);

  const submitQuestion = async () => {
    if (!questionText.trim()) {
      toastError('Please enter a question.');
      return;
    }
    setRecommendations([]);

    setLoadingState('question');
    toast.info('Posting your question...');
    try {
      const response = await fetch(
        'https://main-api.illinoiswcs.org/post-question',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            question: questionText,
            timestamp: new Date().toISOString(),
          }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        toastError(
          errorData.error || 'Failed to post question. Please try again.',
        );
        return;
      }

      setQuestionText('');
      const refreshResponse = await fetch(
        'https://main-api.illinoiswcs.org/qas',
      );
      if (refreshResponse.ok) {
        const refreshedQuestions = await refreshResponse.json();
        setQuestions(refreshedQuestions || []);
      }

      toast.dismiss();
      toast.success('Question posted successfully!');
    } catch (error) {
      toastError('There was an error posting your question. Please try again.');
    } finally {
      setLoadingState(null);
    }
  };

  const submitAnswer = async (questionID) => {
    const text = answerTexts[questionID] || '';
    const nid = netIds[questionID] || '';

    if (!questionID) {
      toastError('Unable to post: question ID is missing.');
      return;
    }
    if (!text.trim()) {
      toastError('Please enter an answer.');
      return;
    }

    setLoadingState(questionID);

    // check toxicity before redirecting to points site
    try {
      const toxicResponse = await fetch(TOXICITY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text }),
      });
      const toxicData = await toxicResponse.json();
      if (toxicData.isToxic) {
        toastError('Answer rejected due to toxic or inappropriate language.');
        setLoadingState(null);
        return;
      }
    } catch (error) {
      toastError('Error checking answer. Please try again.');
      setLoadingState(null);
      return;
    }

    // check for duplicates before redirecting to points site
    try {
      const checkResponse = await fetch(
        `https://main-api.illinoiswcs.org/check-duplicate-answer?questionID=${questionID}&content=${encodeURIComponent(text)}`,
      );
      const checkData = await checkResponse.json();
      if (checkData.isDuplicate) {
        toastError('This answer has already been posted for this question.');
        setLoadingState(null);
        return;
      }
    } catch (error) {
      toastError('Error checking answer. Please try again.');
      setLoadingState(null);
      return;
    }

    sessionStorage.setItem(
      'pendingAnswer',
      JSON.stringify({
        questionID,
        text,
        nid,
        timestamp: new Date().toISOString(),
      }),
    );

    window.location.href = `${process.env.NEXT_PUBLIC_POINTS_URL}/#/submitAnswer/pending`;
  };

  // Fetches similar existing questions as the user types to prevent duplicates
  const startTyping = async (typedText) => {
    const text = typedText.target.value;
    if (recommendationsRef.current) {
      recommendationsRef.current.abort();
    }
    if (text.trim().length === 0) {
      setRecommendations([]);
      return;
    }
    recommendationsRef.current = new AbortController();
    try {
      const response = await fetch(
        `https://main-api.illinoiswcs.org/get-similar-questions?question=${encodeURIComponent(text)}`,
        { signal: recommendationsRef.current.signal },
      );

      const ids = await response.json();
      const similarQuestions = ids
        .map((id) => questions.find((q) => q.QuestionID === parseInt(id, 10)))
        .filter(Boolean); // an id we don't have locally would crash on q.Content
      setRecommendations(similarQuestions.map((q) => q.Content));
    } catch {
      toast.dismiss();
    }
  };

  // Opens the selected question's modal from the recommendations dropdown
  const clickRecommendation = (recommendation) => {
    const match = questions.find((q) => q.Content === recommendation);
    if (!match) return;

    const hasAnswers = match.Answers && match.Answers.length > 0;
    setAnswered(Boolean(hasAnswers)); // so the list behind the modal matches
    setRecommendations([]);
    setSelectedId(match.QuestionID);
  };

  const query = searchText.trim().toLowerCase();
  const filteredQuestions = questions.filter((q) => {
    const hasAnswers = q.Answers && q.Answers.length > 0;
    if (answered !== Boolean(hasAnswers)) return false;
    return !query || (q.Content || '').toLowerCase().includes(query);
  });

  // derived from `questions` so the modal updates after a refresh
  const selectedQuestion = questions.find((q) => q.QuestionID === selectedId);

  const emptyMessage = query
    ? `No ${answered ? 'answered' : 'unanswered'} questions match “${searchText.trim()}”.`
    : `No ${answered ? 'answered' : 'unanswered'} questions yet.`;

  return (
    <main className={`${styles.main}`}>
      <div className={`${styles.container}`}>
        <div className={styles.computerWindowContainer}>
          <ComputerWindow className={styles.window} showButtons={false}>
            <div className={styles.windowContent}>
              <h1>Q&A</h1>
            </div>
          </ComputerWindow>
        </div>

        <p className={styles.descriptionText}>
          Have your own question about WCS or looking for something specific?
          Enter it here! If you’re a WCS member, check out the available
          questions to provide your own answers. View our community guidelines{' '}
          <a
            href="/assets/WCS-QA-Forum-Community-Guidelines.pdf"
            className={styles.diversityLink}
            rel="noreferrer"
          >
            here
          </a>
          .
        </p>

        <div className={styles.content}>
          <QASearchBar value={searchText} onChange={setSearchText} />

          <QAPostBox
            value={questionText}
            onChange={(e) => {
              setQuestionText(e.target.value);
              startTyping(e);
            }}
            onBlur={() => setTimeout(() => setRecommendations([]), 150)}
            onSubmit={submitQuestion}
            disabled={loadingState !== null}
            isLoading={loadingState === 'question'}
            recommendations={recommendations}
            onSelectRecommendation={clickRecommendation}
          />

          <div className={styles.listHeader}>
            <h2 className={styles.listTitle}>Recent questions</h2>
            <QAStatusPills answered={answered} setAnswered={setAnswered} />
          </div>

          {questionsLoading ? (
            <p>Loading questions...</p>
          ) : (
            <div className={styles.questionsList}>
              {filteredQuestions.length === 0 ? (
                <p className={styles.emptyState}>{emptyMessage}</p>
              ) : (
                filteredQuestions.map((question, index) => (
                  <QuestionCard
                    key={question.QuestionID}
                    question={question}
                    index={index}
                    onOpen={setSelectedId}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {selectedQuestion && (
        <QuestionModal
          question={selectedQuestion}
          answerText={answerTexts[selectedQuestion.QuestionID] || ''}
          netId={netIds[selectedQuestion.QuestionID] || ''}
          onAnswerTextChange={(value) =>
            setAnswerTexts((prev) => ({
              ...prev,
              [selectedQuestion.QuestionID]: value,
            }))
          }
          onNetIdChange={(value) =>
            setNetIds((prev) => ({
              ...prev,
              [selectedQuestion.QuestionID]: value,
            }))
          }
          onSubmit={() => submitAnswer(selectedQuestion.QuestionID)}
          onClose={() => setSelectedId(null)}
          disabled={loadingState !== null}
          isLoading={loadingState === selectedQuestion.QuestionID}
        />
      )}
    </main>
  );
}
