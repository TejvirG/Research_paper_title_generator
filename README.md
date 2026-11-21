# Research Paper Title Generator

This project generates a title from a research abstract. It combines a fine-tuned T5 sequence-to-sequence model with a Next.js browser interface.

## Project Behavior

The project accepts an abstract through the web interface or example selector and sends it to a local prediction API. The API loads the model stored in `model/`, generates a title, and returns the generated text to the browser.

```text
Abstract input
    |
    v
Next.js API route
    |
    v
Python inference module
    |
    v
Local T5 tokenizer and model
    |
    v
Generated title
```

The current interface can:

- Accept a manually entered research abstract.
- Populate the text area with one of four predefined examples.
- Submit the abstract through `/api/predict`.
- Validate empty abstracts.
- Disable the generate button while a prediction is running.
- Display the generated title and request status.

## Repository Structure

| Path | Current content |
| --- | --- |
| `inference.py` | Python wrapper for loading the tokenizer and T5 model and generating a title |
| `model/` | Fine-tuned T5 model weights, configuration, and tokenizer assets |
| `arxiv_AI_dataset/` | Serialized training, validation, and test dataset splits |
| `PrepareData.ipynb` | Notebook used to create the processed AI-category dataset |
| `Train.ipynb` | Notebook containing T5 fine-tuning and ROUGE evaluation |
| `Predict.ipynb` | Notebook demonstrating title generation with `inference.py` |
| `requirements.txt` | Python dependencies used by the notebooks and inference module |
| `a2t-app/` | Next.js frontend and local prediction API |

## Data

`PrepareData.ipynb` describes filtering arXiv JSON metadata to records categorized under `cs.AI`, retaining only `abstract` and `title`, splitting the result, and saving it as a Hugging Face Datasets dataset.

The repository includes the processed dataset at `arxiv_AI_dataset/`:

- `train/`
- `val/`
- `test/`

Each split contains serialized Arrow data, split metadata, and dataset state files. The logical schema contains:

| Column | Purpose |
| --- | --- |
| `abstract` | Source text supplied to the model |
| `title` | Reference title used during supervised training |

## Model

The included model is a locally stored `T5ForConditionalGeneration` checkpoint derived from T5-base.

The model configuration in `model/config.json` identifies:

- 12 encoder layers
- 12 decoder layers
- 768-dimensional model representations
- 12 attention heads
- A 32,128-token vocabulary
- Encoder-decoder Transformer architecture
- Float32 parameters

The `model/` directory contains:

- `pytorch_model.bin`
- `config.json`
- `tokenizer.json`
- `tokenizer_config.json`
- `special_tokens_map.json`
- `spiece.model`

## Inference

`inference.py` defines `Abstract2Title`.

Its behavior is:

1. Load `T5ForConditionalGeneration` from the supplied model directory.
2. Load the matching `AutoTokenizer`.
3. Tokenize the abstract with a 512-token source limit.
4. Generate title token IDs with four beams.
5. Decode the generated sequence.
6. Remove special tokens and return the resulting title.

The current generation settings in `inference.py` are:

| Setting | Value |
| --- | --- |
| Temperature | 1 |
| Number of beams | 4 |
| Maximum generated length | 128 |
| Early stopping | Enabled |

The source also includes `numpy`, although the title-generation methods use no NumPy operations directly.

## Training and Evaluation

`Train.ipynb` documents the fine-tuning pipeline:

- Load the T5-base model and tokenizer.
- Load `arxiv_AI_dataset`.
- Tokenize abstracts with the source length limit.
- Tokenize titles as target sequences.
- Replace target padding IDs with `-100` to exclude padding from loss.
- Use `DataCollatorForSeq2Seq` for dynamic padding.
- Train with `Seq2SeqTrainer`.
- Generate validation and test predictions.
- Calculate ROUGE scores.

The notebook records the following validation metrics:

| Metric | Recorded value |
| --- | --- |
| Evaluation loss | 1.670753250 |
| ROUGE-1 | 47.1746 |
| ROUGE-2 | 26.8231 |
| ROUGE-L | 41.7727 |
| ROUGE-Lsum | 41.8263 |

These values describe the saved training experiment output. They are not newly recalculated as part of the current frontend request path.

## Web Application

The `a2t-app/` directory contains a Next.js application using React, Tailwind CSS, Headless UI, and Heroicons.

The application uses:

- `pages/index.js` for the main page and browser-side state.
- `pages/api/predict.js` for the local prediction endpoint.
- `components/core.js` for reusable page, panel, label, text area, and button components.
- `components/ExamplesDropdown.js` for four predefined research abstracts.
- `pages/_app.js` for importing the global stylesheet.
- `styles/global.css` for global styles.
- `next.config.js` to place the Next.js build output in `build/`.

### Prediction Request

The browser sends a JSON object containing `abstract` to `/api/predict`. The API route:

1. Rejects methods other than `POST`.
2. Rejects requests without a non-empty string abstract.
3. Runs `python -c` in the repository root.
4. Imports `Abstract2Title` and loads `model/`.
5. Returns `{ "title": "<generated title>" }` on success.
6. Returns a JSON error on invalid input or prediction failure.

The API route uses a five-minute process timeout and a 1 MB output buffer.

### Example Abstracts

The dropdown in `components/ExamplesDropdown.js` contains:

- MuZero
- Abstraction and Reasoning Corpus
- CLIP
- Vision Transformer

Selecting an example updates the controlled application state and the abstract text area.
