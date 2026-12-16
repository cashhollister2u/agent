import os
import torch
import chromadb
from tqdm import tqdm
from sentence_transformers import SentenceTransformer
import re
from pathlib import Path
from datasets import load_dataset, load_from_disk

# Project root (agent/), so paths work no matter where the app is started from
ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT / "python_train_standalone"
CHROMA_DIR = DATA_DIR / "chroma_db"

URL = ("https://huggingface.co/datasets/code-search-net/code_search_net/"
       "resolve/refs%2Fconvert%2Fparquet/python/train/0000.parquet")

METHOD = re.compile(r"^\s*(?:@[^\n]*\n\s*)*(?:async\s+)?def\s+\w+\s*\(\s*(?:self|cls)\b")

# only returns stadalone fuctions not class methods
def is_standalone(row):
    return "." not in row["func_name"] and not METHOD.match(row["whole_func_string"])

def load_standalone_dataset():
    if (DATA_DIR / "dataset_info.json").exists():
        return load_from_disk(str(DATA_DIR))
    ds = load_dataset("parquet", data_files={"train": URL})["train"]
    ds = ds.filter(is_standalone, num_proc=4)
    ds.save_to_disk(str(DATA_DIR))
    return ds

DS = load_standalone_dataset()

class VectorDatabase:
    def __init__(self):
        self.persist_directory = str(CHROMA_DIR)
        self.client  = chromadb.PersistentClient(path=self.persist_directory)
        self.collection = self.client.get_or_create_collection("General")
        device = "mps" if torch.backends.mps.is_available() else "cpu"
        self.embedder = SentenceTransformer("all-MiniLM-L6-v2", device=device)
        # print(f"Loaded Vector db on {device}")

    def flush(self):
        self.client.delete_collection("General")

    def retrieve_document_ids(self, query, k=5):
        q_emb = self.embedder.encode([query]).tolist()
        results = self.collection.query(
            query_embeddings=q_emb,
            n_results=k,
            include=["documents", "distances"]
        )
        
        documents, distances, doc_ids = results["documents"][0], results["distances"][0], results["ids"][0]
        if not documents or not distances or not doc_ids:
            # print("Error: Missing documents or distances.")    
            return[]    

        zipped = zip(doc_ids, documents, distances)

        paired = [
            {
                "rank": rank + 1, 
                "doc_id": doc_id,
                "document": doc, 
                "score": 1/(1+distance)}
            for rank, (doc_id, doc, distance) in enumerate(zipped)
        ]

        return paired 
                

    def load_corpus(self, ds, batch_size=4096):
        print(os.getcwd())
        max_batch = min(batch_size, self.client.get_max_batch_size())
        docs = ds["func_documentation_string"]
        existing = self.collection.count() 

        for start in tqdm(range(existing, len(docs), max_batch)):
            batch = docs[start:start + max_batch]
            ids = [str(i) for i in range(start, start + len(batch))]
            embeddings = self.embedder.encode(
                batch,
                batch_size=256,            # model-side batch; try 128–512
                convert_to_numpy=True,
                show_progress_bar=False,
            )
            self.collection.add(ids=ids, documents=batch, embeddings=embeddings.tolist())

    def get_document(self, doc_id):
        return DS[int(doc_id)]['whole_func_string']