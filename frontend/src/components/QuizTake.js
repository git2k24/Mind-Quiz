// frontend/src/components/QuizTake.js

import React, { useEffect, useState } from "react";
// --- FIX: Import useNavigate for redirection and our API services ---
import { useParams, useNavigate } from "react-router-dom";
import { getQuizById, submitQuiz, handleApiError } from "../services/api"; // Use our services instead of axios
import toast from "react-hot-toast";

export default function QuizTake() {
  const { id } = useParams();
  const navigate = useNavigate(); // <-- Hook for redirection
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false); // <-- Add state for submission process

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        // --- FIX: Use the getQuizById service which includes the auth token ---
        const res = await getQuizById(id);
        setQuiz(res.data);
      } catch (err) {
        // Use our central error handler
        handleApiError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id]);

  const handleOptionChange = (qId, optionIdx) => {
    setAnswers({
      ...answers,
      [qId]: optionIdx, // Store only the index for single-choice
    });
  };

  const handleSubmit = async () => {
    // Check if all questions have been answered
    if (Object.keys(answers).length !== quiz.questions.length) {
      return toast.error("Please answer all questions before submitting.");
    }
    
    setSubmitting(true);
    try {
      const payload = {
        quizId: quiz._id,
        // Format the answers for the backend
        answers: Object.entries(answers).map(([questionId, selectedOptionIndex]) => ({
          questionId: questionId,
          selectedOptions: [selectedOptionIndex], // Backend expects an array
        })),
      };
      
      // --- FIX: Use the submitQuiz service ---
      const res = await submitQuiz(payload);
      toast.success("Quiz submitted successfully!");

      // --- UX IMPROVEMENT: Redirect to the result page ---
      if (res.data.resultId) {
        navigate(`/result/${res.data.resultId}`);
      } else {
        navigate('/my-results'); // Fallback redirect
      }

    } catch (err) {
      handleApiError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center p-8"><p>Loading quiz...</p></div>;
  if (!quiz) return <div className="text-center p-8"><p>Quiz not found.</p></div>;

  return (
    <div className="bg-white p-6 md:p-8 rounded-lg shadow-md max-w-4xl mx-auto my-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">{quiz.title}</h1>
      <p className="text-gray-600 mb-8">{quiz.description}</p>

      {quiz.questions?.map((q, qIdx) => (
        <div key={q._id} className="mb-8 border-t border-gray-200 pt-6">
          <h2 className="font-semibold text-lg text-gray-700 mb-4">
            {qIdx + 1}. {q.text}
          </h2>
          <div className="ml-4 mt-2 space-y-3">
            {q.options.map((opt, optIdx) => (
              <label key={optIdx} className="block p-4 rounded-lg border border-gray-300 hover:bg-gray-50 cursor-pointer has-[:checked]:bg-blue-50 has-[:checked]:border-blue-500 transition-colors">
                <input
                  type="radio"
                  name={`q-${q._id}`}
                  value={optIdx}
                  checked={answers[q._id] === optIdx}
                  onChange={() => handleOptionChange(q._id, optIdx)}
                  className="mr-3"
                  disabled={submitting}
                />
                {opt.text}
              </label>
            ))}
          </div>
        </div>
      ))}

      <button
        onClick={handleSubmit}
        disabled={submitting || loading}
        className="w-full bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg shadow-md hover:bg-blue-700 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
      >
        {submitting ? 'Submitting...' : 'Submit Quiz'}
      </button>
    </div>
  );
}