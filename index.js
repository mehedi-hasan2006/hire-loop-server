const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
dotenv.config();

const uri = process.env.MONGODB_URI;
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    // db collection
    const db = client.db("hire-loop");
    const jobsCollection = db.collection("jobs");
    const usersCollection = db.collection("user");

    // create new job api
    app.post("/api/jobs", async (req, res) => {
      // get data from body and add add date
      const jobData = {
        ...req.body,
        createdAt: new Date(),
      };

      // get api for display jobs
      app.get("/api/jobs", async (req, res) => {
        const result = await jobsCollection.find().toArray();
        res.send(result);
      });

      // get specific jobs or job details page
      app.get("/api/jobs/:id", async (req, res) => {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await jobsCollection.findOne(query);
        res.send(result);
      });

      // error handling
      try {
        const result = await jobsCollection.insertOne(jobData);
        res.status(201).json({
          message: "Job created successfully",
          jobId: result.insertedId,
        });
      } catch (error) {
        console.error("Error inserting job:", error);
        res.status(500).json({ message: "Failed to create job" });
      }
    });
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
