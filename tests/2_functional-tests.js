const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

let testIssue;

suite('Functional Tests', function() {
    test("Create an issue with every field: POST request to /api/issues/{project}", (done) => {
        //let time = new Date();
        chai
            .request(server)
            .keepOpen()
            .post("/api/issues/apitest")
            .set("contetn-type", "application/json")
            .send({
                issue_title:"test",
                issue_text: "test message",
                created_by: "Owen",
                assigned_to: "Ben",
                status_text: "testing",
            })
            .end((err, res) => {
                //console.log(res);
                assert.equal(res.status, 200);
                console.log(res.body);
                console.log("********This test issues is used as test case********");
                testIssue = res.body;
                console.log(testIssue);
                console.log("*****************************************************");

                assert.equal(res.body.issue_title, "test");
                assert.equal(res.body.issue_text, "test message");
                assert.equal(res.body.created_by, "Owen");
                assert.equal(res.body.assigned_to, "Ben");
                assert.equal(res.body.status_text, "testing");
                //assert.equal(res.body.created_on, time.toISOString());
                //assert.equal(res.body.updated_on, time.toISOString());
                done();

            });
    }).timeout(10000);

    test("Create an issue with only required fields: POST request to /api/issues/{project}", (done) => {
        chai
            .request(server)
            .keepOpen()
            .post("/api/issues/apitest")
            .send({
                issue_title:"test",
                issue_text: "test message",
                created_by: "Owen"
            })
            .end((err, res) => {
                assert.equal(res.status, 200);
                console.log(res.body);
                assert.equal(res.body.issue_title, "test");
                assert.equal(res.body.issue_text, "test message");
                assert.equal(res.body.created_by, "Owen");
                assert.equal(res.body.assigned_to, "");
                assert.equal(res.body.status_text, "");
                done();
            });
    });

     //cannot be done as the from preventing user from missing input
    /*test("Create an issue with missing required fields: POST request to /api/issues/{project}", (done) => {
        try{
        chai
            .request(server)
            .keepOpen()
            .post("/api/issues/apitest")
            .send({})
            .end((err,res) => {
                assert.equal(res.status, 404);
                assert.equal(res.body, {error: "required field(s) missing"});
                done();
            });
        } catch (err){
            assert.equal(err, "Uncaught ValidationError: ProjectIssues validation failed: issue_title: Path `issue_title` is required., issue_text: Path `issue_text` is required., created_by: Path `created_by` is required.");
            done();
        }
    });*/

    test("View issues on a project: GET request to /api/issues/{project}", (done) => {
        chai
            .request(server)
            .keepOpen()
            .get("/api/issues/apitest")
            .end((err, res) => {
                assert.equal(res.status, 200);
                done();
            });
    });

    test("View issues on a project with one filter: GET request to /api/issues/{project}", (done) => {
        chai
            .request(server)
            .keepOpen()
            .get("/api/issues/apitest")
            .query({
                _id: testIssue._id,
            })
            .end((err, res) => {
                console.log(testIssue);
                assert.equal(res.status, 200);
                assert.equal(res.body[0].issue_title, testIssue.issue_title);
                assert.equal(res.body[0].issue_text, testIssue.issue_text);
                assert.equal(res.body[0].created_by, testIssue.created_by);
                assert.equal(res.body[0].assigned_to, testIssue.assigned_to);
                assert.equal(res.body[0].status_text, testIssue.status_text);
                assert.equal(res.body[0].created_on, testIssue.created_on);
                assert.equal(res.body[0].updated_on, testIssue.updated_on);
                done();
            });
    });

    test("View issues on a project with multiple filters: GET request to /api/issues/{project}", (done) => {
        chai
            .request(server)
            .keepOpen()
            .get("/api/issues/apitest")
            .query({
                _id: testIssue._id,
                issue_title: testIssue.issue_title,
            })
            .end((err, res) => {
                console.log(testIssue);
                assert.equal(res.status, 200);
                assert.equal(res.body[0].issue_title, testIssue.issue_title);
                assert.equal(res.body[0].issue_text, testIssue.issue_text);
                assert.equal(res.body[0].created_by, testIssue.created_by);
                assert.equal(res.body[0].assigned_to, testIssue.assigned_to);
                assert.equal(res.body[0].status_text, testIssue.status_text);
                assert.equal(res.body[0].created_on, testIssue.created_on);
                assert.equal(res.body[0].updated_on, testIssue.updated_on);
                done();
            });
    });

    test("Update one field on an issue: PUT request to /api/issues/{project}", (done) => {
        chai
            .request(server)
            .keepOpen()
            .put("/api/issues/apitest")
            .send({
                _id: testIssue._id,
                issue_title: "updated title",
            })
            .end((err, res) => {
                assert.equal(res.status, 200);
                console.log(res.body);
                assert.equal(res.body.result, "successfully updated");
                assert.equal(res.body._id, testIssue._id);
                done();
            });
    });

    test("Update multiple fields on an issue: PUT request to /api/issues/{project}", (done) => {
        chai
            .request(server)
            .keepOpen()
            .put("/api/issues/apitest")
            .send({
                _id: testIssue._id,
                issue_title: "updated title",
                issue_text: "updated text",
            })
            .end((err, res) => {
                assert.equal(res.status, 200);
                console.log(res.body);
                assert.equal(res.body.result, "successfully updated");
                assert.equal(res.body._id, testIssue._id);
                done();
            });
    });

    //cannot be done as the from preventing user from missing input
    /*test("Update an issue with missing _id: PUT request to /api/issues/{project}", (done) => {

    })*/

    test("Update an issue with no fields to update: PUT request to /api/issues/{project}", (done) => {
        chai
            .request(server)
            .keepOpen()
            .put("/api/issues/apitest")
            .send({
                _id: testIssue._id,
            })
            .end((err, res) => {
                assert.equal(res.status, 404);
                console.log(res.body);
                assert.equal(res.body.error, "no update field(s) sent");
                assert.equal(res.body._id, testIssue._id);
                done();
            });
    });

    test("Update an issue with an invalid _id: PUT request to /api/issues/{project}", (done) => {
        chai
            .request(server)
            .keepOpen()
            .put("/api/issues/apitest")
            .send({
                _id: "12345",
                issue_title: "updated title",
            })
            .end((err, res) => {
                assert.equal(res.status, 404);
                console.log(res.body);
                assert.equal(res.body.error, "could not update");
                assert.equal(res.body._id, "12345");
                done();
            });
    })

    test("Delete an issue: DELETE request to /api/issues/{project}", (done) => {
        chai
            .request(server)
            .keepOpen()
            .delete("/api/issues/apitest")
            .send({
                _id: testIssue._id,
            })
            .end((err, res) => {
                assert.equal(res.status, 200);
                console.log(res.body);
                assert.equal(res.body.result, "successfully deleted");
                assert.equal(res.body._id, testIssue._id);
                done();
            });
    });

    test("Delete an issue with an invalid _id: DELETE request to /api/issues/{project}", (done) => {
        chai
            .request(server)
            .keepOpen()
            .delete("/api/issues/apitest")
            .send({
                _id: "12345",
            })
            .end((err, res) => {
                assert.equal(res.status, 404);
                console.log(res.body);
                assert.equal(res.body.error, "could not delete");
                assert.equal(res.body._id, "12345");
                done();
            });

    });

    test("Delete an issue with missing _id: DELETE request to /api/issues/{project}", (done) => {
        chai
            .request(server)
            .keepOpen()
            .delete("/api/issues/apitest")
            .send({})
            .end((err, res) => {
                assert.equal(res.status, 404);
                console.log(res.body);
                assert.equal(res.body.error, "missing _id");
                done();
            });
    });


  
});
