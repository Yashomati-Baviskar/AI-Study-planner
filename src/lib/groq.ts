// Mocked AI Service (Replaces actual API calls)
// This simulates an AI response based on the "Star Syllabus" PDF provided by the user.

export const analyzeSyllabus = async (syllabusText: string) => {
  await new Promise(resolve => setTimeout(resolve, 2500));

  return {
    title: "High-Yield AI & Data Science Placement Roadmap",
    dailyPlans: [
      {
        day: 1,
        topics: [
          {
            id: "p1-t1",
            title: "Phase 1: Math & Python Basics Explained",
            description: "To build AI, you must first speak its language: Math. \n\n**1. Linear Algebra:** Think of this as the math of data arrays. Everything in AI (like an image or a sentence) is converted into numbers arranged in lists (vectors) or grids (matrices). Matrix multiplication is the core operation that powers neural networks.\n\n**2. Multivariate Calculus:** When an AI makes a mistake, it needs to know how to adjust its parameters to do better next time. Calculus (specifically derivatives and gradients) tells the AI exactly which direction to adjust to minimize errors. This is called 'Gradient Descent'.\n\n**3. Probability:** AI doesn't give absolute answers; it gives the 'most likely' answers. Understanding probability helps you grasp how algorithms like Naive Bayes or even LLMs predict the next word.\n\nFor programming, we use **Python**. Specifically, **NumPy** allows us to do blazing-fast math on arrays, and **Pandas** acts like Excel on steroids, letting us clean, filter, and manipulate massive datasets.",
            examples: [
              "Math Example: If you have a neural network predicting house prices, calculus finds the slope of the error curve so the model knows if it should increase or decrease the price weight.",
              "Code Example: Using Pandas `df.dropna()` to instantly remove all incomplete rows in a 1-million row dataset of patient records before feeding it to an AI."
            ],
            completed: false
          },
          {
            id: "p1-t2",
            title: "Phase 1: Classic Machine Learning",
            description: "**Machine Learning (ML)** is teaching a computer to recognize patterns instead of explicitly programming it with rules. \n\n**1. Linear Regression:** The simplest form of ML. It draws a 'line of best fit' through data points to predict a continuous value (like predicting a salary based on years of experience).\n\n**2. Decision Trees:** A model that makes decisions by splitting data based on questions (e.g., 'Is age > 30?', 'Is salary > 50k?'). It looks like a flowchart.\n\n**3. Random Forests:** Instead of relying on one Decision Tree (which might be biased), a Random Forest builds hundreds of trees and averages their predictions. This relies on 'Ensemble Learning' and is incredibly powerful for tabular data.",
            examples: [
              "Example 1: A bank uses a Random Forest to look at a customer's credit history and predict whether they will default on a loan (Classification).",
              "Example 2: A real estate agency uses Linear Regression to predict the exact selling price of a house based on its square footage (Regression)."
            ],
            completed: false
          }
        ],
        quizCompleted: false
      },
      {
        day: 2,
        topics: [
          {
            id: "p2-t1",
            title: "Phase 2: Deep Learning & Neural Networks",
            description: "**Deep Learning** is a subset of ML inspired by the human brain. \n\nA **Neural Network** consists of layers of 'neurons' (nodes). You have an Input Layer (the data), Hidden Layers (where the magic happens), and an Output Layer (the prediction). Each connection between neurons has a 'weight'. During training, the network makes a guess, calculates how wrong it was (the Loss Function), and then uses Backpropagation (calculus) to update all the weights backwards from the output to the input.\n\n**PyTorch** is the industry-standard Python library used to build these networks. It uses 'Tensors', which are just matrices that can run efficiently on GPUs.",
            examples: [
              "Example 1: Feeding an image of a handwritten '7' into the input layer. The hidden layers detect edges and curves, and the output layer lights up the neuron labeled '7'.",
              "Example 2: Writing a PyTorch training loop where you explicitly call `loss.backward()` to compute gradients and `optimizer.step()` to update the weights."
            ],
            completed: false
          },
          {
            id: "p2-t2",
            title: "Phase 2: Computer Vision (CNNs & YOLO)",
            description: "How do computers 'see'? They use **Convolutional Neural Networks (CNNs)**. \n\nInstead of looking at the whole image at once, a CNN slides a small filter (like a magnifying glass) over the image pixel by pixel. This filter detects basic features like horizontal edges or vertical lines. Deeper layers combine these edges into shapes (circles, squares), and even deeper layers recognize complex objects (faces, cars).\n\n**YOLO (You Only Look Once):** Traditional networks look at an image multiple times to find objects. YOLO divides the image into a grid and predicts all objects and their bounding boxes in one single forward pass, making it incredibly fast for real-time video processing.",
            examples: [
              "Example 1: A self-driving car uses a CNN to identify stop signs on the road.",
              "Example 2: Using the YOLOv8 architecture to track football players moving across a field in a live video feed at 60 frames per second."
            ],
            completed: false
          }
        ],
        quizCompleted: false
      },
      {
        day: 3,
        topics: [
          {
            id: "p3-t1",
            title: "Phase 3: Large Language Models (LLMs)",
            description: "**Large Language Models** (like GPT-4) are built on an architecture called the **Transformer** (introduced in the famous paper 'Attention Is All You Need'). \n\nOlder text models read words one by one in order. Transformers read all the words in a sentence at the same time. They use a mechanism called **Self-Attention** to figure out how important every word is to every other word. For example, in the sentence 'The bank of the river', attention helps the model know 'bank' means land, not a financial institution.\n\nBefore text goes into an LLM, it is chopped into pieces called **Tokens**, and converted into arrays of numbers called **Embeddings** (where words with similar meanings have similar numbers).",
            examples: [
              "Zero-Shot Prompting: Asking the model 'Translate this to French: Hello' without giving any prior examples.",
              "Chain-of-Thought Prompting: Adding 'Let's think step by step' to your prompt to force the LLM to break down its reasoning, which dramatically improves math and logic accuracy."
            ],
            completed: false
          },
          {
            id: "p3-t2",
            title: "Phase 3: RAG (Retrieval-Augmented Generation)",
            description: "LLMs have a huge problem: they hallucinate (make things up) and they don't know your private company data. \n\n**RAG** solves this. Instead of relying on the LLM's memory, RAG works like an open-book test. \n1. You convert your private PDFs/documents into Vector Embeddings and store them in a Vector Database (like Pinecone).\n2. When a user asks a question, you search the database for the most relevant paragraphs.\n3. You inject those paragraphs into the prompt and say to the LLM: 'Answer the user's question using ONLY this provided text.'",
            examples: [
              "Example 1: A customer support chatbot that automatically searches the company's private refund policy PDF before generating a reply to the customer.",
              "Example 2: Fine-Tuning vs RAG. Fine-tuning teaches the model a new style or tone (using QLoRA), while RAG is used for giving the model new, factual knowledge."
            ],
            completed: false
          }
        ],
        quizCompleted: false
      },
      {
        day: 4,
        topics: [
          {
            id: "p4-t1",
            title: "Phase 4: Agentic AI & Frameworks",
            description: "A chatbot just talks to you. An **AI Agent** can take actions. \n\nAgents are LLMs hooked up to tools (like a calculator, web browser, or code execution engine). The LLM acts as the 'brain' that decides which tool to use. For example, if you ask 'What is Apple's stock price multiplied by 10?', the Agent will decide to first use the Web Search tool to find the price, and then use the Calculator tool to multiply it.\n\nWe build these using frameworks like **LangChain** (which provides the 'glue' to connect LLMs to tools) and **CrewAI** (which allows you to spin up a team of specialized agents, like one 'Researcher Agent' and one 'Writer Agent', who talk to each other to complete a task).",
            examples: [
              "Example 1: Using LangChain to give an LLM access to a SQL database, allowing the user to ask 'How many users joined today?' in plain English, and the agent writes and executes the SQL query itself.",
              "Example 2: A CrewAI setup where Agent A scrapes news articles about tech, and Agent B summarizes them into a daily newsletter."
            ],
            completed: false
          }
        ],
        quizCompleted: false
      }
    ]
  };
};

export const generateQuiz = async (topics: any[]) => {
  await new Promise(resolve => setTimeout(resolve, 1500));
  const topicTitles = topics.map(t => t.title).join(" and ");

  if (topicTitles.includes("Math & Python")) {
    return {
      questions: [
        { 
          id: "q1", 
          questionText: "What mathematical concept tells a neural network which direction to adjust its weights to minimize errors?", 
          options: ["Probability", "Gradient Descent (Calculus)", "Linear Algebra", "Matrix Multiplication"], 
          correctAnswerIndex: 1,
          explanation: "Gradient Descent uses derivatives (Calculus) to find the slope of the error curve, pointing the neural network in the exact direction needed to reduce the loss."
        },
        { 
          id: "q2", 
          questionText: "In Classic Machine Learning, what does a Random Forest do?", 
          options: ["Uses a single, highly biased decision tree", "Draws a line of best fit", "Averages the predictions of hundreds of decision trees", "Predicts the next word in a sentence"], 
          correctAnswerIndex: 2,
          explanation: "A Random Forest is an 'ensemble' method. By averaging the predictions of hundreds of individual decision trees, it cancels out the biases of any single tree, leading to highly accurate results."
        },
        { 
          id: "q3", 
          questionText: "Why do we use NumPy in AI programming?", 
          options: ["To style webpages", "To build databases", "For blazing-fast math on arrays", "To create user interfaces"], 
          correctAnswerIndex: 2,
          explanation: "NumPy is written in C under the hood, making it significantly faster than standard Python lists for executing complex matrix math and linear algebra operations."
        },
        { 
          id: "q4", 
          questionText: "Which ML algorithm is considered the simplest and predicts a continuous value?", 
          options: ["Linear Regression", "CNN", "K-Means", "Transformer"], 
          correctAnswerIndex: 0,
          explanation: "Linear Regression fits a straight line through data points to predict continuous numerical values (like predicting a salary or house price), making it the fundamental building block of predictive modeling."
        },
        { 
          id: "q5", 
          questionText: "What is the primary function of the Pandas library?", 
          options: ["Training deep learning models", "Data manipulation and cleaning", "3D Rendering", "Server routing"], 
          correctAnswerIndex: 1,
          explanation: "Pandas provides DataFrames (similar to Excel spreadsheets) that allow data scientists to efficiently filter, clean, and manipulate massive datasets before feeding them to ML models."
        }
      ]
    };
  } else if (topicTitles.includes("Deep Learning")) {
    return {
      questions: [
        { 
          id: "q1", 
          questionText: "During neural network training, what calculates how wrong the model's guess was?", 
          options: ["The Input Layer", "The Loss Function", "The Output Layer", "The Tensors"], 
          correctAnswerIndex: 1,
          explanation: "The Loss Function compares the model's prediction to the actual ground truth and outputs a single number representing how 'wrong' the guess was. The goal of training is to minimize this number."
        },
        { 
          id: "q2", 
          questionText: "How does YOLO differ from traditional object detection?", 
          options: ["It looks at the image multiple times", "It only detects one object", "It divides the image into a grid and predicts everything in a single pass", "It relies entirely on Random Forests"], 
          correctAnswerIndex: 2,
          explanation: "Traditional models (like R-CNN) scan an image multiple times to find regions of interest. YOLO (You Only Look Once) passes the entire image through the network exactly once, making it extremely fast for real-time video."
        },
        { 
          id: "q3", 
          questionText: "What are 'Tensors' in PyTorch?", 
          options: ["Matrices that can run efficiently on GPUs", "Audio files", "User interface components", "Database tables"], 
          correctAnswerIndex: 0,
          explanation: "Tensors are simply multi-dimensional arrays (like matrices). In PyTorch, they are specially designed to be loaded onto Graphics Processing Units (GPUs) to accelerate deep learning calculations."
        },
        { 
          id: "q4", 
          questionText: "What type of network is best suited for image processing?", 
          options: ["Recurrent Neural Network", "Convolutional Neural Network (CNN)", "Decision Tree", "Support Vector Machine"], 
          correctAnswerIndex: 1,
          explanation: "CNNs use 'convolutional filters' that slide across an image to detect spatial patterns like edges, shapes, and textures, making them the state-of-the-art architecture for computer vision."
        },
        { 
          id: "q5", 
          questionText: "What does backpropagation do?", 
          options: ["Initializes data", "Calculates gradients backwards to update weights", "Displays the final image", "Gathers web data"], 
          correctAnswerIndex: 1,
          explanation: "Backpropagation applies the chain rule of calculus starting from the Output Layer all the way back to the Input Layer, calculating exactly how much each weight contributed to the error so they can be corrected."
        }
      ]
    };
  } else if (topicTitles.includes("LLMs")) {
    return {
      questions: [
        { 
          id: "q1", 
          questionText: "What mechanism allows Transformers to figure out how important every word is to every other word?", 
          options: ["Self-Attention", "Backpropagation", "Convolutional Filters", "Decision Splitting"], 
          correctAnswerIndex: 0,
          explanation: "Self-Attention looks at all words in a sequence simultaneously and assigns 'attention weights' between them, allowing the model to understand deep context (like distinguishing between a river 'bank' and a financial 'bank')."
        },
        { 
          id: "q2", 
          questionText: "What is the primary purpose of RAG (Retrieval-Augmented Generation)?", 
          options: ["To train an LLM from scratch", "To prevent hallucinations by fetching factual data from a private database", "To make an LLM generate images", "To teach an LLM a new language style"], 
          correctAnswerIndex: 1,
          explanation: "Instead of relying on the LLM's static training memory, RAG searches a secure, private database for documents relevant to the user's query and forces the LLM to read those documents before answering, eliminating hallucinations."
        },
        { 
          id: "q3", 
          questionText: "What are Tokens in the context of LLMs?", 
          options: ["Cryptocurrency", "Small pieces of chopped text", "Server passwords", "Training images"], 
          correctAnswerIndex: 1,
          explanation: "LLMs do not read letters or full words; they read 'tokens'. A token is a chunk of characters. Chopping text into tokens makes it much more efficient for the model to process languages and syntax."
        },
        { 
          id: "q4", 
          questionText: "What is Chain-of-Thought prompting?", 
          options: ["Asking for code only", "Asking the LLM to think step by step", "Prompting with zero context", "Using a database query"], 
          correctAnswerIndex: 1,
          explanation: "By simply telling the LLM 'Let's think step by step', you force it to generate intermediate reasoning steps before arriving at the final answer, dramatically increasing its accuracy on math and logic problems."
        },
        { 
          id: "q5", 
          questionText: "What are Vector Embeddings?", 
          options: ["Arrays of numbers where similar words have similar numbers", "3D graphical assets", "Routing protocols", "CSS animations"], 
          correctAnswerIndex: 0,
          explanation: "An embedding translates a word's meaning into a high-dimensional mathematical vector. Words with similar meanings (like 'Dog' and 'Puppy') will be mathematically close to each other in this vector space."
        }
      ]
    };
  } else {
    return {
      questions: [
        { 
          id: "q1", 
          questionText: "What is the main difference between a standard chatbot and an AI Agent?", 
          options: ["An Agent has a better personality", "An Agent can take actions using external tools", "A chatbot is faster", "There is no difference"], 
          correctAnswerIndex: 1,
          explanation: "While a chatbot is confined to generating text, an Agent has access to external tools (like executing Python code, browsing the web, or querying databases) allowing it to autonomously take actions in the real world."
        },
        { 
          id: "q2", 
          questionText: "What is LangChain primarily used for?", 
          options: ["Drawing graphs", "Connecting LLMs to external tools", "Cleaning datasets", "Building mobile apps"], 
          correctAnswerIndex: 1,
          explanation: "LangChain acts as the 'glue code'. It provides pre-built modules and chains that make it incredibly easy to connect LLMs to databases, search engines, and other software."
        },
        { 
          id: "q3", 
          questionText: "What does an AI agent use as its 'brain'?", 
          options: ["A SQL Database", "A Large Language Model (LLM)", "A web browser", "A calculator"], 
          correctAnswerIndex: 1,
          explanation: "The LLM serves as the reasoning engine for the Agent. It takes the user's goal, figures out what steps are needed, decides which tools to call, and analyzes the output of those tools."
        },
        { 
          id: "q4", 
          questionText: "What is CrewAI designed for?", 
          options: ["Single-agent chat", "Multi-agent orchestration and teamwork", "Database hosting", "Styling web pages"], 
          correctAnswerIndex: 1,
          explanation: "CrewAI allows you to define a 'crew' of multiple distinct agents (e.g., a Manager, a Researcher, and a Writer), assign them specific goals, and have them autonomously collaborate and pass tasks between each other."
        },
        { 
          id: "q5", 
          questionText: "Why would an agent use a Web Search tool?", 
          options: ["To look up real-time information it wasn't trained on", "To increase its parameter size", "To change its underlying architecture", "To write better Python syntax"], 
          correctAnswerIndex: 0,
          explanation: "LLMs have a knowledge cutoff date. By giving an Agent access to a Web Search tool, it can fetch live information (like today's weather or current stock prices) to ground its responses in real-time reality."
        }
      ]
    };
  }
};

export const askQuestion = async (topicTitle: string, question: string) => {
  await new Promise(resolve => setTimeout(resolve, 2000));

  const lowerQ = question.toLowerCase();

  // Basic keyword mapping for deep explanations
  if (lowerQ.includes("gradient descent") || lowerQ.includes("calculus") || lowerQ.includes("slope")) {
    return "Great question! Imagine you are blindfolded on a mountain and trying to find the lowest valley (which represents the lowest error). You take a step and feel the slope of the ground with your foot. If it slopes downward to the right, you step right. \n\nCalculus (specifically the derivative) gives the network the exact 'slope' of the error curve at any given point. By continuously taking steps in the opposite direction of the slope, the neural network eventually reaches the bottom of the valley, minimizing its mistakes. That is Gradient Descent.";
  }
  
  if (lowerQ.includes("random forest") || lowerQ.includes("tree")) {
    return "Think of a Random Forest like a jury. A single decision tree might be heavily biased by specific data points—just like a single juror might have personal biases. But if you gather a 'forest' of hundreds of different trees, and let them all vote on the final prediction, their individual biases cancel each other out. This 'Ensemble' method creates a highly robust model that prevents overfitting.";
  }

  if (lowerQ.includes("attention") || lowerQ.includes("transformer")) {
    return "Self-Attention is the breakthrough that made ChatGPT possible. Instead of reading a sentence left-to-right like humans do, a Transformer reads all the words at the exact same time. It then calculates mathematical 'attention weights' between every word pair. \n\nFor example, in 'The bat flew out of the cave', the word 'bat' pays high attention to 'flew' and 'cave', helping the model instantly realize it's a mammal, not a baseball bat. It grasps context perfectly.";
  }

  if (lowerQ.includes("rag") || lowerQ.includes("retrieval")) {
    return "Retrieval-Augmented Generation (RAG) is like giving an open-book exam to an AI. \n\n1. When you upload a private PDF, the system converts the text into numbers (Vector Embeddings) and stores them.\n2. When you ask a question, the system finds the paragraphs in the PDF that mathematically match your question.\n3. It pastes those exact paragraphs into the prompt and tells the AI: 'Read this text and answer the user.' This strictly grounds the AI in truth and prevents hallucination.";
  }

  // Generic deep fallback
  return `That's an excellent question regarding ${topicTitle}. \n\nIn the context of modern AI architecture, everything boils down to optimizing weights and minimizing loss. Whether you are dealing with computer vision, natural language processing, or autonomous agents, the core methodology involves transforming real-world unstructured data into a high-dimensional mathematical space (vectors), and using sophisticated matrix multiplications to find patterns.\n\nTo master this, you must focus heavily on the underlying Math (Linear Algebra and Calculus), and practice building these architectures from scratch in PyTorch rather than just using high-level libraries.`;
};
