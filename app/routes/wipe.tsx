import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { usePuterStore } from "~/lib/puter";

const WipeApp = () => {
  const { auth, isLoading, error, fs, kv } = usePuterStore();
  const navigate = useNavigate();
  const [files, setFiles] = useState<FSItem[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusText, setStatusText] = useState("");

  const loadFiles = async () => {
    const data = (await fs.readDir("./")) as FSItem[];
    setFiles(data || []);
  };

  useEffect(() => {
    loadFiles();
  }, []);

  useEffect(() => {
    if (!isLoading && !auth.isAuthenticated) {
      navigate("/auth?next=/wipe");
    }
  }, [isLoading]);

  const handleDelete = async () => {
    setIsDeleting(true);
    setStatusText("Deleting files...");

    for (const file of files) {
      await fs.delete(file.path);
    }

    setStatusText("Clearing database...");
    await kv.flush();

    await loadFiles();

    setStatusText("Redirecting to home...");

    setTimeout(() => {
      navigate("/");
    }, 1500);
  };

  if (isLoading) return <div className="p-10 text-center">Loading...</div>;
  if (error) return <div className="p-10 text-center text-red-500">{error}</div>;

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-xl p-10 space-y-8">

        {/* Heading */}
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">
            Wipe Application Data
          </h1>
          <p className="text-gray-500 mt-2">
            Remove all stored files and key-value data from your Puter storage.
          </p>

          <p className="mt-4 text-sm text-gray-600">
            Signed in as:
            <span className="font-semibold ml-1">
              {auth.user?.username}
            </span>
          </p>
        </div>

        {/* Warning */}
        <div className="border border-yellow-300 bg-yellow-50 rounded-lg p-5">
          <p className="font-semibold text-yellow-700 mb-1">⚠ Warning</p>
          <p className="text-yellow-700 text-sm">
            This action will permanently delete all stored files and database
            entries for this app. This cannot be undone.
          </p>
        </div>

        {/* Files */}
        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            Stored Files
          </h2>

          {files.length === 0 ? (
            <p className="text-gray-400 text-sm">No files found.</p>
          ) : (
            <div className="space-y-3">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="flex flex-col bg-gray-50 border rounded-lg p-4"
                >
                  <span className="font-medium text-gray-800">
                    {file.name}
                  </span>
                  <span className="text-xs text-gray-500 break-all">
                    {file.path}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Button */}
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="w-full bg-red-500 hover:bg-red-600 transition text-white font-semibold py-3 rounded-lg shadow-sm"
        >
          {isDeleting ? "Deleting Data..." : "Wipe App Data"}
        </button>

        {statusText && (
          <p className="text-center text-sm text-gray-500">
            {statusText}
          </p>
        )}

      </div>
    </main>
  );
};

export default WipeApp;