import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { getQuizzes, deleteQuiz, handleApiError } from "../services/api";
import toast from "react-hot-toast";

const Dashboard = () => {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const res = await getQuizzes();
        if (res.data) setQuizzes(res.data);
      } catch (err) {
        handleApiError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, []);

  const handleDelete = async (quizId) => {
    // Add a confirmation dialog to prevent accidental deletion
    if (window.confirm("Are you sure you want to delete this quiz? This will also remove all student results for it.")) {
      try {
        await deleteQuiz(quizId);
        // Remove the quiz from the state to update the UI instantly
        setQuizzes(quizzes.filter((quiz) => quiz._id !== quizId));
        toast.success("Quiz deleted successfully!");
      } catch (err) {
        handleApiError(err);
      }
    }
  };

  return (
    <div className="dashboard container mx-auto p-6">
      <div className="page-header mb-8">
        <h1 className="page-title text-4xl font-extrabold text-gray-800 mb-2">Welcome, {user?.username} 👋</h1>
        <p className="page-subtitle text-lg text-gray-600">
          {user?.role === "teacher"
            ? "Manage your quizzes and track student results."
            : "Choose a quiz to test your knowledge."}
        </p>

        <div className="action-buttons flex space-x-4 mt-6">
          {user?.role === "teacher" && (
            <Link to="/create-quiz" className="btn btn-primary bg-primary hover:bg-primary-dark text-white font-semibold py-2 px-4 rounded-lg shadow-md transition duration-300">
              ➕ Create New Quiz
            </Link>
          )}
           {/* We made this button student-only in the Navigation, so let's do it here too */}
          {user?.role === "student" && (
            <Link to="/my-results" className="btn btn-secondary bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg shadow-md transition duration-300">
              📊 My Results
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="loading text-center p-8">
          <div className="spinner mb-4"></div>
          <p className="text-gray-600">Loading quizzes...</p>
        </div>
      ) : quizzes.length === 0 ? (
        <div className="empty-state bg-white p-8 rounded-lg shadow-md text-center">
          <div className="empty-icon text-5xl mb-4">📭</div>
          <p className="empty-text text-xl text-gray-700">
            {user?.role === "teacher"
              ? "You haven’t created any quizzes yet. Get started now!"
              : "No quizzes are available at the moment. Please check back later."}
          </p>
          {user?.role === "teacher" && (
            <Link to="/create-quiz" className="btn btn-primary bg-primary hover:bg-primary-dark text-white font-semibold py-2 px-4 rounded-lg shadow-md transition duration-300 mt-6 inline-block">
              Create First Quiz
            </Link>
          )}
        </div>
      ) : (
        <div className="quiz-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz, index) => (
            <motion.div
              key={quiz._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="flex"
            >
              <div className="quiz-card relative w-full bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-xl hover:border-primary transition-all duration-300 flex flex-col justify-between">
                <div>
                  <h3 className="quiz-title text-xl font-bold text-gray-800 mb-2">{quiz.title}</h3>
                  <p className="quiz-description text-gray-600 text-sm mb-4">{quiz.description}</p>
                  <div className="quiz-meta text-gray-500 text-xs mb-4">
                    <span className="quiz-author mr-4">
                      By: <span className="font-semibold">{quiz.createdBy?.username || "Unknown"}</span>
                    </span>
                    <span className="quiz-questions">
                      {quiz.questions?.length || 0} Questions
                    </span>
                  </div>
                </div>
                <div className="flex justify-end mt-4 space-x-2 z-10">
                  {user?.role === "student" && (
                    <Link to={`/quiz/${quiz._id}`} className="btn btn-primary bg-secondary hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition duration-300">
                      🎯 Take Quiz
                    </Link>
                  )}
                  {user?.role === "teacher" && (
                    <>
                      <Link to={`/quiz/${quiz._id}/analytics`} className="btn btn-info bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition duration-300">
                        📊 View Analytics
                      </Link>
                      <button
                        onClick={() => handleDelete(quiz._id)}
                        className="btn bg-danger hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition duration-300"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;