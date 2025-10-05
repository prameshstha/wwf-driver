import { Link } from "react-router-dom";

const PageNotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
      <h1 className="text-5xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-lg text-gray-600 mb-6">
        Sorry, the page you are looking for does not exist.
      </p>
      <Link
        to="/"
        className="text-white bg-primary hover:bg-primary-700 px-5 py-2 rounded-full transition"
      >
        Go Home
      </Link>
    </div>
  );
};

export default PageNotFound;
