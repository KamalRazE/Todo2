const express = require('express');
const methodOverride = require('method-override');
const app = express();

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true}));
app.use(express.static('public'));
app.use(methodOverride('_method'));

require('dotenv').config(); // load env variable from .env file
const mongoose = require("mongoose");

const trySchema = new mongoose.Schema({
    name: String,
    completed:{
        type: Boolean,
        default: false
    },
    priority: {
        type: String,
        enum:['Important', 'Medium', 'Low'],
        default: 'Important'
    }
});

//model
const item = mongoose.model('task', trySchema);

app.get('/', async function(req, res) {
    try {
        const filter = req.query.priority || 'All';
        const query = filter === 'All' ? {} : { priority: filter };

        const tasks = await item.find(query);
        
        res.render('list', { tasks, filter});
    }
    catch (err) {
        console.error(err);
        res.status(500).send('An error occurred');
    }
});

app.post('/add', async function(req, res){
    try {
        const itemName = req.body.text;
        const itemPriority = req.body.priority;

        const todo4 = new item({
            name: itemName,
            priority: itemPriority,
            completed: false
        });
        
        await  todo4.save();
        res.redirect('/');
    }
    catch (err) {
        console.error(err);
        res.status(500).send('Faild to add task');
    }
});

// POST  route to update task status

 app.post('/toggle/:id', async (req, res) => {
    try{
        const taskId = req.params.id;
        const task = await item.findById(taskId);
        if(task){
            task.completed = !task.completed;
            await task.save();
        }
        res.redirect('/');
    } 
    catch (err){
        console.error(err);
        res.status(500).send('error toggling task');
    }
 });

 // Edit route

  app.put('/edit/:id', async(req, res) =>{
    console.log("Updating ID:", req.params.id);
    console.log("New text:", req.body.text);

    await item.findByIdAndUpdate(req.params.id, {name: req.body.text})
    res.redirect('/');
  });


// DELETE request to delete an item 

app.delete('/delete/:id', async (req, res) =>{
    try{
        const taskId = req.params.id;
        await item.findByIdAndDelete(taskId);
        res.redirect('/');
    }
    catch (err){
        console.error(err);
        res.status(500).send('Error deleting task.');
    }
}) 
 
//Clear

app.post("/clear-all", async(req, res) => {
    task = await item.deleteMany({});
    res.redirect('/');
});


mongoose.connect(process.env.MONGO_URI)
.then(() => {
     console.log("Connected to MongoDB Atlas");
    
    app.listen(3000, function(){
      console.log('Server started at port 3000');
    });
})

.catch(err => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
});

//create server

