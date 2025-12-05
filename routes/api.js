'use strict';

require('dotenv').config();

const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URI);

let bodyParser = require('body-parser');




module.exports = function (app) {
  let issueSchema = {
    projectName: {type:String, required: true}, 
    issue_title: {type: String, required: true},
    issue_text: {type: String, required: true},
    created_by: {type: String, required: true},
    assigned_to: {type: String},
    status_text:{type: String},
    created_on: {type: Date, required: true},
    updated_on: {type: Date, required: true},
    open: {type:Boolean, required: true},
  };

  let projectData = mongoose.model("ProjectIssues", issueSchema);

  app.use(bodyParser.urlencoded({extended: false}));
  app.use(bodyParser.json());

  app.route('/api/issues/:project')
  
    .get(async function (req, res){
      let project = req.params.project;
      //let issues = [];
      try{
        await projectData.find({
          projectName: project,
          ...req.query,
        })
        .exec()
        .then(item => {
          console.log(item);
          //issues.push(item);
          let result = [];
          item.forEach( i => {
            result.push({
              issue_title: i.issue_title,
              issue_text: i.issue_text,
              created_by: i.created_by,
              assigned_to: i.assigned_to,
              status_text: i.status_text,
              created_on: i.created_on,
              updated_on: i.updated_on,
              open: i.open,
              _id: i._id,
            });
            

          });
          res.send(result);
        });
        //console.log(issues);
        //res.send(issues);
        return;
      } catch(err){
        res.status(404).send({error: "failed to send GET request"});
      }
  })

    
    //create new issue
    
    .post(function (req, res, next){
      let project = req.params.project;
      let title = req.body.issue_title;
      let text = req.body.issue_text;
      let createdBy = req.body.created_by;
      let assignedTo = req.body.assigned_to;
      let statusText = req.body.status_text;
      let date = new Date();
      if(title === "" || text === "" || createdBy === ""){
        console.log("missing field");
        res.status(404).send({error: "required field(s) missing"});
        return;
      }

      if(assignedTo === undefined){
        assignedTo = "";
      }

      if(statusText === undefined){
        statusText = "";
      }
      
      let newIssue = new projectData({
        projectName: project, 
        issue_title: title, 
        issue_text: text, 
        created_by: createdBy, 
        assigned_to: assignedTo, 
        status_text: statusText,
        created_on: date,
        updated_on: date,
        open: true,
      });
      newIssue.save();
      console.log("created new issue!");
      res.send({
        issue_title: newIssue.issue_title,
        issue_text: newIssue.issue_text,
        created_by: newIssue.created_by,
        assigned_to: newIssue.assigned_to,
        status_text: newIssue.status_text,
        created_on: newIssue.created_on,
        updated_on: newIssue.updated_on,
        open: newIssue.open,
        _id: newIssue._id,
      });
      return;
      //next();
      
    })
    
    .put(async function (req, res){
      let project = req.params.project;
      let _id = req.body._id;
      if(_id === ""){
        res.send({error: "missing _id"});
        return;
      }
      let title = req.body.issue_title;
      let text = req.body.issue_text;
      let createdBy = req.body.created_by;
      let assignedTo = req.body.assigned_to;
      let statusText = req.body.status_text;
      let open = req.body.open;
      
      let date = new Date();
      try{
        let issue = await projectData.findById(_id);
        if(!issue){
          res.status(404).send({error: "issue does not exist"});
          return;
        }
        if(!title && !text && !createdBy && ! assignedTo && ! statusText && ! open){
          res.status(404).send({error: 'no update field(s) sent', _id: _id});
          return;
        }
        await projectData.findByIdAndUpdate(_id, {
          ...req.body,
          updated_on: date,
        });
        res.send({result: "successfully updated", _id: _id});
        return;
      } catch(err){
        console.log(err);
        res.status(404).send({error: 'could not update', _id: _id});
      }
      
    })
    
    .delete(async function (req, res){
      let project = req.params.project;
      let _id = req.body._id;
      if(_id === "" || _id === undefined){
        res.status(404).send({error: "missing _id"});
        return;
      }
      try{
        let issue = await projectData.findById(_id);
        if(!issue){
          res.status(404).send({error: "issue does not exist"});
          return;
        }

        await projectData.findByIdAndDelete(_id);
        res.send({ result: 'successfully deleted', '_id': _id });

      } catch(err){
        console.log(err);
        res.status(404).send({ error: 'could not delete', '_id': _id });
      }
      
    });
    
};
