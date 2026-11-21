import Head from "next/head";
import { useState } from "react";
import { Container, Paper, Label, Textarea, Button } from "../components/core";
import ExamplesDropdown from "../components/ExamplesDropdown";

export default function Home() {
  const [abstract, setAbstract] = useState();
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const predict = async () => {
    if (!abstract || !abstract.trim()) {
      setStatus("Please enter or choose an abstract");
      return;
    }

    setStatus("The Model is Generating the Title");
    setLoading(true);

    try {
      const raw_response = await fetch("/api/predict", {
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({ abstract }),
      });

      if (!raw_response.ok) {
        const error = await raw_response.json();
        throw new Error(error.error || "Prediction request failed");
      }

      const response = await raw_response.json();
      const output = response.title;
      setTitle(output);
    } catch (err) {
      console.log(err);
      alert("Something went wrong! Please try again.");
    }

    setStatus("Model is Ready");
    setLoading(false);
  };

  return (
    <div>
      <Head>
        <title>Research Paper Title Generator</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* <main className="flex flex-col w-full flex-1 px-20"> */}
      <Container>
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-4xl mt-4">
            <span className="font-bold text-blue-600">
              Research Paper Title Generator
            </span>
          </h1>

          <p className="mt-3 text-lg sm:text-xl text-gray-700">
            A T5-based Sequence to Sequence Model for Generating Titles for ML
            Papers using the Abstract{" "}
          </p>
        </div>

        <Paper>
          <div className="flex justify-between items-center mb-2">
            <Label>About the project</Label>
          </div>
          <p className="mb-2 text-base text-gray-700">
            Writing a research paper is one thing and coming up with a catchy
            title for it is another. This tool can help you in generating titles
            for your papers by taking the abstract as the input. If you want to
            just test the model, you can choose an example abstract from the
            dropdown on the right.
          </p>

          <div className="flex justify-between items-center flex-wrap">
            <Label>Abstract of the Paper</Label>
            <ExamplesDropdown
              setAbstract={(val) => {
                document.getElementById("abstract").value = val;
                setAbstract(val);
              }}
            />
          </div>
          <Textarea
            id="abstract"
            placeholder="Enter the Abstract of an AI Paper"
            onChange={(e) => {
              setAbstract(e.target.value);
            }}
          />
          <div className="flex justify-between items-start flex-wrap">
            <p>
              <span className="font-semibold text-gray-700">Status:</span>{" "}
              {status}
            </p>
            <div className="flex items-center justify-center mt-2">
              <Button
                className="w-full"
                disabled={loading}
                onClick={async () => {
                  await predict();
                }}
              >
                Generate Title
              </Button>
            </div>
          </div>
        </Paper>

        <Paper>
          <Label>Generated Title</Label>
          <div className="text-gray-600 text-lg border p-2">{title}</div>
        </Paper>
      </Container>
    </div>
  );
}
