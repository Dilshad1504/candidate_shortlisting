const mongoose = require('mongoose');

const uri = "mongodb+srv://dilshad15:Pass12345@zobo6ql.mongodb.net/candidate_shortlisting?retryWrites=true&w=majority";

mongoose.connect(uri)
  .then(() => { console.log("SUCCESS WITH SRV!"); process.exit(0); })
  .catch(err => { 
      console.error("FAIL SRV:", err.message); 
      
      const uriOld = "mongodb://dilshad15:Pass12345@ac-nhjcgwh-shard-00-00.zobo6ql.mongodb.net:27017,ac-nhjcgwh-shard-00-01.zobo6ql.mongodb.net:27017,ac-nhjcgwh-shard-00-02.zobo6ql.mongodb.net:27017/candidate_shortlisting?ssl=true&replicaSet=atlas-bqk7jp-shard-0&authSource=admin";
      mongoose.connect(uriOld)
        .then(() => { console.log("SUCCESS WITH OLD URI!"); process.exit(0); })
        .catch(err2 => { console.error("FAIL OLD:", err2.message); process.exit(1); })
  });
