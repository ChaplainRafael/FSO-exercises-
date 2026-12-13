const mongoose = require("mongoose");

const password = process.argv[2];

if (!password) {
  console.log("Please provide the database password");
  process.exit(1);
}

const name = process.argv[3];
const number = process.argv[4];

const url = `mongodb+srv://techpriest:${password}@fso.reazu1a.mongodb.net/`;

const personSchema = new mongoose.Schema({
  name: String,
  number: String,
});

const Person = mongoose.model("Person", personSchema);

const main = async () => {
  try {
    await mongoose.connect(url, { family: 4 });

    if (name && number) {
      const person = new Person({
        name,
        number,
      });

      await person.save();

      console.log(`added ${name} number ${number} to phonebook`);
    } else {
      const persons = await Person.find({});

      console.log("phonebook:");

      persons.forEach((person) => {
        console.log(`${person.name} ${person.number}`);
      });
    }
  } catch (error) {
    console.error("Database operation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

main();
