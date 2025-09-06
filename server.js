const mysql = require("mysql2");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");

const app = express();
var enqvariable = "";
let otpStore = {};

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const dbconfig = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",
  port: 3306,
  database: "msi_1.0.0",
});

const Transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: "mnknaveenkumar1221@gmail.com",
    pass: "qxbm qnkh gdsk ocea",
  },
});

app.post("/RegisterCheck", (req, res) => {
  const { email } = req.body;

  let newArr = ["1","2","3","4","5","6","7","8","9","0","A","B","C","D","E" ];
  let finalOtp = "";
  for (let i = 0; i <= 6; i++) {
    let SumOtp = Math.floor(Math.random() * newArr.length);
    finalOtp += newArr[SumOtp];
  }
  otpStore[email] = finalOtp;

  let mailCheck = {
    from: '"SDLC TEAM" <mnknaveenkumar1221@gmail.com>',
    to: email,
    subject: "OTP verification",
    text: "Your OTP for the login is " + otpStore[email],
  };

  console.log(mailCheck.text);
  Transporter.sendMail(mailCheck, (error, result) => {
    if (error) {
      return res.send(error);
    }
    res.send("Email sent");
  });
});

app.post("/OTPCheck", async (req, res) => {
  const { username, email, mobileno, password, otp } = req.body;

  const hashedpassword = await bcrypt.hash(password, 12);
  if (!otpStore[email]) {
    return res.send({ error: "No OTP sent to this email" });
  }

  if (otpStore[email] !== otp) {
    return res.send({ error: "Invalid OTP" });
  }
  const q =
    "insert into registeruserdata(Username,email,mobile_no,Password)values(?,?,?,?)";
  dbconfig.query(
    q,
    [username, email, mobileno, hashedpassword],
    (err, result) => {
      if (err) {
        return res.send({ error: err.message });
      }
      delete otpStore[email];
      res.send({ status: 200, message: "User registered successfully" });
    }
  );
});

dbconfig.connect((error) => {
  if (error) {
    console.log("DB connect failed", error.message);
  }
  console.log("DB connect Successfully");
});

app.post("/enquiryidgenerator", (req, res) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  let enqid = 0;

  let newrollno = 0;
  const enqidget =
    "SELECT enquiryid FROM enquiryform order by enquiryid desc limit 1";
  dbconfig.query(enqidget, (error, result) => {
    if (error) {
      console.log("error vanthuruchu", error.message);
      return;
    }
    // res.json({ data: result })

    var eid = result[0].enquiryid;
    var rollno = eid.split("-");
    newrollno = parseInt(rollno[1]) + 1;
    enqvariable = `ENQ${year}${month}${day}-${newrollno}`;
    res.send({ enqid: enqvariable });
  });
});

app.post("/EnquiryData", (req, res) => {
  const enqid = enqvariable;

  const {enqdate, enqname,enqemail,enqmobileno, enqaddress, enqcity,enqspouse, enqdob, enqgender, enqoccu, enqclgname, enqedu, enqdegree,enqcourse,enqpassedout,enqintcourse,enqplacedata, enqreference, enqexpdate,enqnextfollow,enqregstatus,enqfilestatus,} = req.body;

  const inputquery =
    "insert into enquiryform values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";

  dbconfig.query(
    inputquery,
    [enqid,enqdate, enqname, enqemail,enqmobileno,enqaddress,enqcity,enqspouse, enqdob, enqgender,enqoccu,enqclgname,enqedu,enqdegree,enqcourse,enqpassedout,enqintcourse, enqplacedata,enqreference,enqexpdate,enqnextfollow, enqregstatus,enqfilestatus, ],
    (err, result) => {
      if (err) {
        res.send({ status: 201 });
        return;
      } else {
        res.send({ status: 200 });
        let mailCheck = {
          from: '" SDLC TEAM" <mnknaveenkumar1221@gmail.com>',
          to: enqemail,
          subject: `SDLC ERODE`,
          html: `Dear User ${enqname}<br/>With Greetings : <br/><br/>Thank you for Visiting SDLC erode. <br/><br/>Your EnquiryId is <b>${enqid}</b> <br/><br/>Use this enquiry id for further proceedings with sdlc erode. <br/><br/>
          for any othe further questions contact:9876543210 <br/><br/>with Regards: <br/>Front office manager <br/>sdlc erode
          <br/><br/>Address: <br/>No 12B Second Floor, <br/>Ramasamy St,<br/>opp. Federal Bank, Nggo Colony,<br/>Erode-638009 `,
        };

        Transporter.sendMail(mailCheck, (error, result) => {
          if (error) {
            return res.send(error);
          }
          res.send("Email sent");
        });
      }
    }
  );
});

app.post("/LoginCheck", (req, res) => {
  const { username, password } = req.body;
  const q =
    "select username,password from registeruserdata where username=? and password=?";
  dbconfig.query(q, [username, password], (error, result) => {
    if (error) {
      res.send({ status: 201 });
    }
    res.send({ status: 200 });
  });
});

app.post("/RetriveData", (req, res) => {
    const retrive = 'select * from registeruserdata;'
    dbconfig.query(retrive,(err,result)=>{
      if(err){
        res.send({status:201})
      }
      else{
        res.send({result:result})
      }
    })
});

app.post('/enquiryretriveData',(req,res)=>{
  const enquiry='select * from enquiryform'
  dbconfig.query(enquiry,(err,result)=>{
    if (err) {
      res.send({status:201})
      return
    }
    else{
      res.send({result:result})
    }
  })
})

app.listen(5001, (error) => {
  if (error) {
    console.log("Server Disconnected", error.message);
  }
  console.log("Server connected");
});
