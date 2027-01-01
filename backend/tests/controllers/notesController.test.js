import { expect } from "chai";
import sinon from "sinon";
import Note from "../../src/models/Note.js";
import {
  getAllNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
} from "../../src/controllers/notesController.js";

describe("Notes Controller - getAllNotes", function () {
  let sandbox;
  let req;
  let res;

  beforeEach(function () {
    sandbox = sinon.createSandbox();

    req = {
      user: {
        id: "user123",
      },
    };

    res = {
      status: sandbox.stub().returnsThis(),
      json: sandbox.stub().returnsThis(),
    };
  });

  afterEach(function () {
    sandbox.restore();
  });

  it("should retrieve all notes belonging to the logged-in user", async function () {
    const notes = [
      { _id: "note1", title: "First Note", userId: "user123" },
      { _id: "note2", title: "Second Note", userId: "user123" },
    ];

    const sortStub = sandbox.stub().resolves(notes);
    const findStub = sandbox.stub(Note, "find").returns({
      sort: sortStub,
    });

    await getAllNotes(req, res);

    expect(findStub.calledWith({ userId: "user123" })).to.be.true;
    expect(sortStub.calledWith({ createdAt: -1 })).to.be.true;
    expect(res.status.calledWith(200)).to.be.true;
    expect(res.json.calledWith(notes)).to.be.true;
  });

  it("should return an empty array when the user has no notes", async function () {
    const sortStub = sandbox.stub().resolves([]);
    sandbox.stub(Note, "find").returns({
      sort: sortStub,
    });

    await getAllNotes(req, res);

    expect(res.status.calledWith(200)).to.be.true;
    expect(res.json.calledWith([])).to.be.true;
  });

  it("should handle database errors", async function () {
    const sortStub = sandbox
      .stub()
      .rejects(new Error("Database connection failed"));

    sandbox.stub(Note, "find").returns({
      sort: sortStub,
    });

    await getAllNotes(req, res);

    expect(res.status.calledWith(500)).to.be.true;
  });
});

describe("Notes Controller - getNoteById", function () {
  let sandbox;
  let req;
  let res;

  beforeEach(function () {
    sandbox = sinon.createSandbox();
    req = {
      user: { id: "user123" },
      params: { id: "note123" },
    };
    res = {
      status: sandbox.stub().returnsThis(),
      json: sandbox.stub().returnsThis(),
    };
  });

  afterEach(function () {
    sandbox.restore();
  });

  it("should retrieve a note belonging to the logged-in user", async function () {
    const note = { _id: "note123", title: "Test Note" };
    const findStub = sandbox.stub(Note, "findOne").resolves(note);

    await getNoteById(req, res);

    expect(
      findStub.calledWith({
        _id: "note123",
        userId: "user123",
      }),
    ).to.be.true;
    expect(res.json.calledWith(note)).to.be.true;
  });

  it("should return 404 when note does not exist", async function () {
    sandbox.stub(Note, "findOne").resolves(null);

    await getNoteById(req, res);

    expect(res.status.calledWith(404)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal("Note Not Found");
  });

  it("should return 400 for an invalid note ID", async function () {
    sandbox
      .stub(Note, "findOne")
      .rejects(Object.assign(new Error("Invalid ID"), { name: "CastError" }));

    await getNoteById(req, res);

    expect(res.status.calledWith(400)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal("Invalid note ID");
  });

  it("should handle database errors", async function () {
    sandbox
      .stub(Note, "findOne")
      .rejects(new Error("Database connection failed"));

    await getNoteById(req, res);

    expect(res.status.calledWith(500)).to.be.true;
  });
});

describe("Notes Controller - createNote", function () {
  let sandbox;
  let req;
  let res;

  beforeEach(function () {
    sandbox = sinon.createSandbox();
    req = {
      user: { id: "507f1f77bcf86cd799439011" },
      body: {
        title: "  Test Note  ",
        content: "  Test Content  ",
      },
    };
    res = {
      status: sandbox.stub().returnsThis(),
      json: sandbox.stub().returnsThis(),
    };
  });

  afterEach(function () {
    sandbox.restore();
  });

  it("should create a note successfully", async function () {
    const saveStub = sandbox.stub(Note.prototype, "save").resolves();

    await createNote(req, res);

    expect(saveStub.calledOnce).to.be.true;
    expect(saveStub.thisValues[0].title).to.equal("Test Note");
    expect(saveStub.thisValues[0].content).to.equal("Test Content");
    expect(saveStub.thisValues[0].userId.toString()).to.equal(
      "507f1f77bcf86cd799439011",
    );
    expect(res.status.calledWith(201)).to.be.true;
    expect(res.json.firstCall.args[0].success).to.be.true;
  });

  it("should reject missing or invalid title and content", async function () {
    req.body.title = "";

    const saveStub = sandbox.stub(Note.prototype, "save");

    await createNote(req, res);

    expect(res.status.calledWith(400)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal(
      "Title and content are required",
    );
    expect(saveStub.called).to.be.false;
  });

  it("should handle database errors", async function () {
    sandbox
      .stub(Note.prototype, "save")
      .rejects(new Error("Database connection failed"));

    await createNote(req, res);

    expect(res.status.calledWith(500)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal(
      "Error in creating note",
    );
  });

  it("should reject an undefined request body", async function () {
    const req = {
      body: undefined,
      user: { id: "507f1f77bcf86cd799439011" },
    };

    const res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub().returnsThis(),
    };

    await createNote(req, res);

    expect(res.status.calledWith(400)).to.be.true;
  });
});

describe("Notes Controller - updateNote", function () {
  let sandbox;
  let req;
  let res;

  beforeEach(function () {
    sandbox = sinon.createSandbox();
    req = {
      user: { id: "user123" },
      params: { id: "note123" },
      body: {
        title: "  Updated Title  ",
        content: "  Updated Content  ",
      },
    };
    res = {
      status: sandbox.stub().returnsThis(),
      json: sandbox.stub().returnsThis(),
    };
  });

  afterEach(function () {
    sandbox.restore();
  });

  it("should update a note successfully", async function () {
    const updatedNote = {
      _id: "note123",
      title: "Updated Title",
      content: "Updated Content",
    };

    const updateStub = sandbox
      .stub(Note, "findOneAndUpdate")
      .resolves(updatedNote);

    await updateNote(req, res);

    expect(updateStub.firstCall.args[0]).to.deep.equal({
      _id: "note123",
      userId: "user123",
    });
    expect(updateStub.firstCall.args[1]).to.deep.equal({
      title: "Updated Title",
      content: "Updated Content",
    });
    expect(updateStub.firstCall.args[2]).to.deep.equal({
      returnDocument: "after",
      runValidators: true,
    });
    expect(res.status.calledWith(200)).to.be.true;
    expect(res.json.calledWith(updatedNote)).to.be.true;
  });

  it("should reject missing or invalid title and content", async function () {
    req.body.content = "";

    const updateStub = sandbox.stub(Note, "findOneAndUpdate");

    await updateNote(req, res);

    expect(res.status.calledWith(400)).to.be.true;
    expect(updateStub.called).to.be.false;
  });

  it("should return 404 when note does not exist", async function () {
    sandbox.stub(Note, "findOneAndUpdate").resolves(null);

    await updateNote(req, res);

    expect(res.status.calledWith(404)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal("Note Not Found");
  });

  it("should return 400 for an invalid note ID", async function () {
    sandbox
      .stub(Note, "findOneAndUpdate")
      .rejects(Object.assign(new Error("Invalid ID"), { name: "CastError" }));

    await updateNote(req, res);

    expect(res.status.calledWith(400)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal("Invalid note ID");
  });

  it("should handle database errors", async function () {
    sandbox
      .stub(Note, "findOneAndUpdate")
      .rejects(new Error("Database connection failed"));

    await updateNote(req, res);

    expect(res.status.calledWith(500)).to.be.true;
  });

  it("should reject an undefined request body", async function () {
    const req = {
      body: undefined,
      params: { id: "507f1f77bcf86cd799439011" },
      user: { id: "507f1f77bcf86cd799439011" },
    };

    const res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub().returnsThis(),
    };

    await updateNote(req, res);

    expect(res.status.calledWith(400)).to.be.true;
  });
});

describe("Notes Controller - deleteNote", function () {
  let sandbox;
  let req;
  let res;

  beforeEach(function () {
    sandbox = sinon.createSandbox();
    req = {
      user: { id: "user123" },
      params: { id: "note123" },
    };
    res = {
      status: sandbox.stub().returnsThis(),
      json: sandbox.stub().returnsThis(),
    };
  });

  afterEach(function () {
    sandbox.restore();
  });

  it("should delete a note successfully", async function () {
    const deletedNote = { _id: "note123" };
    const deleteStub = sandbox
      .stub(Note, "findOneAndDelete")
      .resolves(deletedNote);

    await deleteNote(req, res);

    expect(
      deleteStub.calledWith({
        _id: "note123",
        userId: "user123",
      }),
    ).to.be.true;
    expect(res.status.calledWith(200)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal(
      "Note Deleted Succesfully!",
    );
  });

  it("should return 404 when note does not exist", async function () {
    sandbox.stub(Note, "findOneAndDelete").resolves(null);

    await deleteNote(req, res);

    expect(res.status.calledWith(404)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal("Note Not Found");
  });

  it("should return 400 for an invalid note ID", async function () {
    sandbox
      .stub(Note, "findOneAndDelete")
      .rejects(Object.assign(new Error("Invalid ID"), { name: "CastError" }));

    await deleteNote(req, res);

    expect(res.status.calledWith(400)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal("Invalid note ID");
  });

  it("should handle database errors", async function () {
    sandbox
      .stub(Note, "findOneAndDelete")
      .rejects(new Error("Database connection failed"));

    await deleteNote(req, res);

    expect(res.status.calledWith(500)).to.be.true;
  });
});
