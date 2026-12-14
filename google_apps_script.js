// Google Apps Script — Sync Live Term VI Google Sheet Timetable to Supabase & Send Daily Wazir Emails
// Spreadsheet ID: 1NTnbylzojXWy_BvLTSQu8JBVx25Zvkvv9ZGbD3AmYQg

const SUPABASE_URL = "https://frnyuuywkteqiyinlrmp.supabase.co";
const SUPABASE_KEY = "sb_publishable_dfysjA_5CU1AmweExgrmiA_FD0AS34o";
const SHEET_ID = "1NTnbylzojXWy_BvLTSQu8JBVx25Zvkvv9ZGbD3AmYQg";
const TERM_START_DATE_KEY = "2026-12-14";

// Wazir Members Configuration (9 active members for Term VI)
const WAZIR_MEMBERS = {
  "ipm04niketp@iimrohtak.ac.in": {
    "name": "Niket Parikh",
    "courses": ["ACFC", "CGSR", "DVM", "ITCM Sec-A", "ME", "SECS", "Caps Sec-B"]
  },
  "pgp16hidayrajsinhc@iimrohtak.ac.in": {
    "name": "Hidayrajsinh Chauhan",
    "courses": ["ACFC", "CGSR", "DVM", "ITCM Sec-A", "ME", "SECS", "Caps Sec-D"]
  },
  "ipm04adityabs@iimrohtak.ac.in": {
    "name": "Aditya Brijgopal Sarda",
    "courses": ["ACFC", "CGSR", "DVM", "ITCM Sec-A", "ME", "SECS", "Caps Sec-B"]
  },
  "ipm04prithivit@iimrohtak.ac.in": {
    "name": "Prithivi Tejeshwar",
    "courses": ["ACFC", "CGSR", "DVM", "ITCM Sec-B", "ME", "SECS", "Caps Sec-D"]
  },
  "pgp16tanishthav@iimrohtak.ac.in": {
    "name": "Tanishtha Verma",
    "courses": ["ACFC", "CGSR", "DVM", "ME", "SECS", "Caps Sec-D"]
  },
  "pgp16akshita@iimrohtak.ac.in": {
    "name": "Akshita",
    "courses": ["ACFC", "CGSR", "DVM", "ITCM Sec-B", "ME", "SECS", "Caps Sec-B"]
  },
  "ipm04mridulu@iimrohtak.ac.in": {
    "name": "Mridul Upadhyay",
    "courses": ["ACFC", "CGSR", "DVM", "ITCM Sec-A", "ME", "SECS", "Caps Sec-B"]
  },
  "pgp16divyanshid@iimrohtak.ac.in": {
    "name": "Divyanshi Dongre",
    "courses": ["ITCM Sec-A", "ME", "MITI", "SECS", "SF", "Caps Sec-B"]
  },
  "ipm04rainaa@iimrohtak.ac.in": {
    "name": "Raina Arjun",
    "courses": ["ACFC", "CGSR", "DVM", "ITCM Sec-A", "ME", "SECS", "Caps Sec-B"]
  }
};

// Official Term VI Faculty Directory (PGP 16)
const FACULTY_MAP = {
  "ITCM": "Dr. Ayushi Agarwal",
  "ITCM Sec-A": "Dr. Ayushi Agarwal",
  "ITCM Sec-B": "Dr. Ayushi Agarwal",
  "DVM": "Dr. Sumeet Sharma",
  "GFO": "Visiting Faculty (GFO)",
  "AIBL": "Dr. Sumeet Sharma",
  "AI": "Dr. Sumeet Sharma",
  "MITI": "Dr. Rupika Khanna",
  "MITI+": "Dr. Rupika Khanna",
  "BeF": "Dr. Amit Pandey",
  "PF": "Dr. Anamika Rana",
  "SF": "Dr Surbhi Verma",
  "TATS": "Dr Anand Kumar Mishra",
  "ACFC": "Kyle S. Wells",
  "HRA": "Dr. Rama Shankar Yadav",
  "LD": "Dr. Lubna Rashid Malik",
  "P&P": "Dr. Madhurima Mishra",
  "MMT": "Dr. Shatrughan Yadav",
  "MMT Sec-A": "Dr. Shatrughan Yadav",
  "MMT Sec-B": "Dr. Shatrughan Yadav",
  "WDI": "Dr. Lubna Rashid Malik",
  "FOW": "Prof. Koustab Ghosh",
  "Caps": "Dr. Harmanjit Singh",
  "Caps Sec-A": "Dr. Harmanjit Singh",
  "Caps Sec-B": "Dr. Ankit Kesharwani",
  "Caps Sec-C": "Dr. Ankit Kesharwani",
  "Caps Sec-D": "Dr. Harmanjit Singh",
  "RM": "Dr. Mihir Kushwah",
  "CGSR": "Dr. Rubina Chakma",
  "MAM": "Visiting Faculty (MAM)",
  "ME": "Dr. Archit V. Tapar",
  "DM": "Dr. Ankit Kesharwani",
  "DM Sec-A": "Dr. Ankit Kesharwani",
  "DM Sec-B": "Dr. Ankit Kesharwani",
  "CSY": "Dr. Pranav Dharmani",
  "ILM": "Dr. Anurag Tiwari",
  "ILM Sec-A": "Dr. Anurag Tiwari",
  "ILM Sec-B": "Dr. Anurag Tiwari",
  "SOM": "Dr. Peeyush Pandey",
  "OPC": "Dr. Ashwani Kumar",
  "SECS": "Dr. Nitin Sahu"
};

const QUOTES = [
  "Love is beautiful. So is being employed.",
  "The only way to do great work is to love what you do. - Steve Jobs",
  "It always seems impossible until it's done. - Nelson Mandela",
  "Success is not final, failure is not fatal: it is the courage to continue that counts. - Winston Churchill",
  "Opportunities don't happen, you create them. - Chris Grosser",
  "The secret of getting ahead is getting started. - Mark Twain",
  "Consulting is the art of telling someone how to build a watch after borrowing their own watch.",
  "An expert is a person who has made all the mistakes that can be made in a very narrow field. - Niels Bohr",
  "Action is the foundational key to all success. - Pablo Picasso",
  "The best way to predict the future is to create it. - Peter Drucker",
  "Focus on being productive instead of busy. - Tim Ferriss"
];

function doGet(e) {
  try {
    if (e && e.parameter && e.parameter.debug) {
      var ss = SpreadsheetApp.openById(SHEET_ID);
      var sheet = ss.getSheets()[0];
      var raw = sheet.getRange(1, 1, 15, 19).getDisplayValues();
      return ContentService.createTextOutput(JSON.stringify(raw, null, 2)).setMimeType(ContentService.MimeType.JSON);
    }

    var sessions = fetchTimetableSessions();
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      term: "Term VI",
      count: sessions.length,
      lastUpdated: new Date().toISOString(),
      sessions: sessions
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function mapToCourseCode(cName) {
  if (!cName) return "";
  var str = String(cName).trim();
  var u = str.toUpperCase();

  var secMatch = u.match(/SEC[\s\-]*([A-D])/);
  var secStr = secMatch ? (" Sec-" + secMatch[1]) : "";

  // Exact / prefix Term VI course matches
  if (u === "ITCM" || u.indexOf("IT CONSULTING") !== -1) return "ITCM" + secStr;
  if (u === "DVM" || u.indexOf("DATA VISUALIZATION") !== -1) return "DVM";
  if (u === "GFO" || u.indexOf("GAMIFICATION") !== -1) return "GFO";
  if (u === "AIBL" || u === "AI" || u.indexOf("AI FOR BUSINESS") !== -1) return "AIBL";
  if (u === "MITI" || u === "MITI+" || u.indexOf("MANAGING INTERNATIONAL TRADE") !== -1) return "MITI";
  if (u === "BEF" || u.indexOf("BEHAVIOURAL FINANCE") !== -1 || u.indexOf("BEHAVIORAL FINANCE") !== -1) return "BeF";
  if (u === "PF" || u.indexOf("PROJECT FINANCE") !== -1) return "PF";
  if (u === "SF" || u.indexOf("SUSTAINABLE FINANCE") !== -1) return "SF";
  if (u === "TATS" || u.indexOf("TECHNICAL ANALYSIS") !== -1) return "TATS";
  if (u === "ACFC" || u.indexOf("APPLIED CORPORATE FINANCE") !== -1) return "ACFC";
  if (u === "HRA" || u.indexOf("HR ANALYTICS") !== -1) return "HRA";
  if (u === "LD" || u.indexOf("LEADERSHIP DEVELOPMENT") !== -1) return "LD";
  if (u === "P&P" || u === "P & P" || u.indexOf("POWER & POLITICS") !== -1 || u.indexOf("POWER AND POLITICS") !== -1) return "P&P";
  if (u === "MMT" || u.indexOf("MAKING AND MANAGING TEAMS") !== -1) return "MMT" + secStr;
  if (u === "WDI" || u.indexOf("WORKFORCE DIVERSITY") !== -1) return "WDI";
  if (u === "FOW" || u.indexOf("FUTURE OF WORK") !== -1) return "FOW";
  if (u === "CAPS" || u.indexOf("CAPSTONE") !== -1) return "Caps" + secStr;
  if (u === "RM" || u.indexOf("RURAL MARKETING") !== -1) return "RM";
  if (u === "CGSR" || u.indexOf("CORPORATE GOVERNANCE") !== -1) return "CGSR";
  if (u === "MAM" || u.indexOf("MARKETING ANALYTICS") !== -1) return "MAM";
  if (u === "ME" || u.indexOf("MARKETING ETHICS") !== -1) return "ME";
  if (u === "DM" || u.indexOf("DIGITAL MARKETING") !== -1) return "DM" + secStr;
  if (u === "CSY" || u.indexOf("COMPETITIVE STRATEGY") !== -1) return "CSY";
  if (u === "ILM" || u.indexOf("INTERNATIONAL LOGISTICS") !== -1) return "ILM" + secStr;
  if (u === "SOM" || u.indexOf("SERVICE OPERATION") !== -1) return "SOM";
  if (u === "OPC" || u.indexOf("OPERATION PLANNING") !== -1) return "OPC";
  if (u === "SECS" || u.indexOf("SHARING ECONOMY") !== -1) return "SECS";
  if (u.indexOf("PROJECT COURSE") !== -1) return "Project Course";

  return "";
}

function formatDateToKey(dVal) {
  if (!dVal) return "";
  if (dVal instanceof Date) {
    if (isNaN(dVal.getTime())) return "";
    var yr = dVal.getFullYear();
    var mo = String(dVal.getMonth() + 1).padStart(2, '0');
    var da = String(dVal.getDate()).padStart(2, '0');
    return yr + "-" + mo + "-" + da;
  }
  var str = String(dVal).trim();

  var mSlash = str.match(/^(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/);
  if (mSlash) {
    var day = String(mSlash[1]).padStart(2, '0');
    var mon = String(mSlash[2]).padStart(2, '0');
    var yr = mSlash[3] ? (mSlash[3].length === 2 ? ('20' + mSlash[3]) : mSlash[3]) : '2026';
    return yr + "-" + mon + "-" + day;
  }

  var mISO = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (mISO) {
    return mISO[1] + "-" + String(mISO[2]).padStart(2, '0') + "-" + String(mISO[3]).padStart(2, '0');
  }

  var mText = str.match(/^(\d{1,2})[\/\-]([A-Za-z]{3})(?:[\/\-](\d{2,4}))?/);
  if (mText) {
    var day = String(mText[1]).padStart(2, '0');
    var monthMap = { 'JAN':'01', 'FEB':'02', 'MAR':'03', 'APR':'04', 'MAY':'05', 'JUN':'06', 'JUL':'07', 'AUG':'08', 'SEP':'09', 'OCT':'10', 'NOV':'11', 'DEC':'12' };
    var mon = monthMap[mText[2].toUpperCase()] || '12';
    var yr = mText[3] ? (mText[3].length === 2 ? ('20' + mText[3]) : mText[3]) : (parseInt(mon, 10) <= 5 ? '2027' : '2026');
    return yr + "-" + mon + "-" + day;
  }

  var pDate = new Date(str);
  if (!isNaN(pDate.getTime())) {
    var yr = pDate.getFullYear();
    var mo = String(pDate.getMonth() + 1).padStart(2, '0');
    var da = String(pDate.getDate()).padStart(2, '0');
    return yr + "-" + mo + "-" + da;
  }
  return "";
}

function normalizeTimeSlot(rawCell) {
  var match = String(rawCell || "").match(/(\d{1,2}):(\d{2})\s*[\-–—to]+\s*(\d{1,2}):(\d{2})/i);
  if (!match) return "";
  var sH = parseInt(match[1], 10);
  var sM = match[2];
  var eH = parseInt(match[3], 10);
  var eM = match[4];
  if (sH < 8) sH += 12;
  if (eH < 8) eH += 12;
  if (sH === 8 && sM === "30") sM = "45";
  return String(sH).padStart(2, '0') + ":" + sM + " - " + String(eH).padStart(2, '0') + ":" + eM;
}

function fetchTimetableSessions() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheets = ss.getSheets();
  var sessions = [];
  var seenKeys = {};

  var sectionRooms = { "A": "LR 02", "B": "LR 07", "C": "LR 06", "D": "LR 06" };
  var sectionedCourses = ["DM", "ILM", "ITCM", "MMT", "Caps"];

  for (var s = 0; s < sheets.length; s++) {
    var sheet = sheets[s];
    var data = sheet.getDataRange().getValues();
    if (!data || data.length < 4) continue;

    var headerRowIdx = -1;
    var timeSlotCols = [];

    // Find the row that contains the time slots (must have at least 3 cells with HH:MM - HH:MM)
    for (var r = 0; r < Math.min(10, data.length); r++) {
      var row = data[r];
      var slotsInThisRow = [];
      for (var c = 0; c < Math.min(14, row.length); c++) {
        var normSlot = normalizeTimeSlot(row[c]);
        if (normSlot) {
          slotsInThisRow.push({ col: c, slot: normSlot });
        }
      }
      if (slotsInThisRow.length >= 3) {
        timeSlotCols = slotsInThisRow;
        headerRowIdx = r;
        break;
      }
    }

    if (headerRowIdx === -1 || timeSlotCols.length === 0) continue;

    var currentDateKey = "";
    var currentDayName = "";

    for (var r = headerRowIdx + 1; r < data.length; r++) {
      var row = data[r];
      if (!row || row.length < 2) continue;

      var cellA = row[0];
      if (cellA instanceof Date) {
        var formatted = formatDateToKey(cellA);
        if (formatted) {
          currentDateKey = formatted;
          currentDayName = Utilities.formatDate(cellA, Session.getScriptTimeZone(), "EEEE");
        }
      } else if (cellA) {
        var strA = String(cellA).trim();
        var parsedA = formatDateToKey(strA);
        if (parsedA) {
          currentDateKey = parsedA;
        }
        if (/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)$/i.test(strA)) {
          currentDayName = strA;
        }
      }

      if (!currentDateKey || currentDateKey < TERM_START_DATE_KEY) continue;

      var sectionLetter = "";
      var s1 = String(row[1] || "").trim().toUpperCase();
      var s0 = String(row[0] || "").trim().toUpperCase();
      if (s1 === "A" || s1 === "B" || s1 === "C" || s1 === "D") {
        sectionLetter = s1;
      } else if (s0 === "A" || s0 === "B" || s0 === "C" || s0 === "D") {
        sectionLetter = s0;
      } else {
        var mSec = (s1 + " " + s0).match(/SEC(?:TION)?[\s\-]*([A-D])/i);
        if (mSec) sectionLetter = mSec[1].toUpperCase();
      }

      if (!sectionLetter) continue;

      for (var t = 0; t < timeSlotCols.length; t++) {
        var colIdx = timeSlotCols[t].col;
        var slotTime = timeSlotCols[t].slot;

        var rawCell = String(row[colIdx] || "").trim();
        if (!rawCell) continue;
        var upperCell = rawCell.toUpperCase();
        if (upperCell === "LUNCH" || upperCell === "SUNDAY" || upperCell.indexOf("SUNDAY (") === 0 || upperCell.indexOf("HOLIDAY") !== -1 || upperCell.indexOf("CHRISTMAS") !== -1 || upperCell.indexOf("REPUBLIC") !== -1 || upperCell.indexOf("BREAK") !== -1) {
          continue;
        }

        var cleanVal = rawCell.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
        // Supports formats like "PF 1 A (AR)", "Caps 1 B (AK2)", "P&P 1 B (MM)", "PF 1 (AR)"
        var match = cleanVal.match(/^([A-Za-z0-9&\+\-\s]+?)\s*(\d+)?\s*(?:([A-D])\s+)?(?:\(([^)]+)\))?$/);
        if (match) {
          var rawCode = match[1].trim();
          var cellSec = match[3] ? match[3].trim().toUpperCase() : "";
          var profInitials = match[4] ? match[4].trim() : "";

          var courseCode = mapToCourseCode(rawCode);
          if (!courseCode) continue;

          var effectiveSec = cellSec || sectionLetter;
          var baseCourse = courseCode.split(' ')[0];
          var courseId = courseCode;
          if (sectionedCourses.indexOf(baseCourse) !== -1 && courseId.indexOf("Sec-") === -1) {
            courseId = baseCourse + " Sec-" + effectiveSec;
          }

          var roomName = (baseCourse === "MITI") ? "LR 05" : (sectionRooms[effectiveSec] || "LR 07");
          var faculty = FACULTY_MAP[courseId] || FACULTY_MAP[baseCourse] || profInitials || "Faculty";

          var uniqueKey = currentDateKey + "_" + slotTime + "_" + courseId + "_" + effectiveSec;
          if (!seenKeys[uniqueKey]) {
            seenKeys[uniqueKey] = true;
            sessions.push({
              dateKey: currentDateKey,
              day: currentDayName || "Scheduled",
              slot: slotTime,
              courseId: courseId,
              subject: cleanVal,
              room: roomName,
              instructor: faculty,
              section: effectiveSec
            });
          }
        }
      }
    }
  }

  Logger.log("Total parsed Term VI sessions across sheet: " + sessions.length);
  return sessions;
}

function syncTimetableToSupabase() {
  try {
    var sessions = fetchTimetableSessions();
    Logger.log("Found " + sessions.length + " Term VI sessions. Syncing to Supabase...");

    if (!sessions || sessions.length === 0) return;

    var url = SUPABASE_URL + "/rest/v1/timetable";
    var headers = {
      "apikey": SUPABASE_KEY,
      "Authorization": "Bearer " + SUPABASE_KEY,
      "Content-Type": "application/json",
      "Prefer": "resolution=merge-duplicates"
    };

    // Clear stale/rescheduled/duplicate Term VI rows before inserting fresh live snapshot
    try {
      var delResp = UrlFetchApp.fetch(url + "?date_key=gte." + TERM_START_DATE_KEY, {
        "method": "delete",
        "headers": headers,
        "muteHttpExceptions": true
      });
      Logger.log("Cleared old Term VI rows (" + delResp.getResponseCode() + ")");
    } catch (delErr) {
      Logger.log("Warning clearing old Term VI rows: " + delErr.toString());
    }

    var chunkSize = 50;
    for (var i = 0; i < sessions.length; i += chunkSize) {
      var chunk = sessions.slice(i, i + chunkSize);
      var payload = chunk.map(function(s) {
        return {
          date_key: s.dateKey,
          day: s.day || "Scheduled",
          slot: s.slot,
          course_id: s.courseId,
          subject: s.subject || s.courseId,
          room: s.room,
          instructor: s.instructor,
          section: s.section
        };
      });

      var options = {
        "method": "post",
        "headers": headers,
        "payload": JSON.stringify(payload),
        "muteHttpExceptions": true
      };

      try {
        var response = UrlFetchApp.fetch(url, options);
        Logger.log("Chunk " + (Math.floor(i / chunkSize) + 1) + " Supabase response (" + response.getResponseCode() + "): " + response.getContentText());
      } catch (chunkErr) {
        Logger.log("Error syncing chunk " + (Math.floor(i / chunkSize) + 1) + ": " + chunkErr.toString());
      }
    }
  } catch (err) {
    Logger.log("Error in syncTimetableToSupabase: " + err.toString());
  }
}

function sendDailyScheduleEmails() {
  try {
    var sessions = fetchTimetableSessions();

    var tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    var year = tomorrow.getFullYear();
    var month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    var day = String(tomorrow.getDate()).padStart(2, '0');
    var dateKey = year + "-" + month + "-" + day;

    var formattedDate = tomorrow.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    var dayOfYear = Math.floor((tomorrow - new Date(tomorrow.getFullYear(), 0, 0)) / 86400000);
    var quote = QUOTES[dayOfYear % QUOTES.length];

    var tomorrowClasses = sessions.filter(function(s) {
      return s.dateKey === dateKey;
    });

    function isStudentEnrolled(studentCourses, courseId) {
      if (!studentCourses || !courseId) return false;
      var baseId = courseId.split(' ')[0];
      for (var i = 0; i < studentCourses.length; i++) {
        var c = studentCourses[i];
        var cBase = c.split(' ')[0];
        if (cBase === baseId) {
          if (c.indexOf("Sec-") !== -1 && courseId.indexOf("Sec-") !== -1) {
            if (c !== courseId) continue;
          }
          return true;
        }
      }
      return false;
    }

    for (var email in WAZIR_MEMBERS) {
      var member = WAZIR_MEMBERS[email];
      var name = member.name;
      var courses = member.courses;

      var myClasses = tomorrowClasses.filter(function(c) {
        return isStudentEnrolled(courses, c.courseId);
      });

      myClasses.sort(function(a, b) {
        return a.slot.localeCompare(b.slot);
      });

      var htmlBody = '<div style="font-family: \'Segoe UI\', Tahoma, Geneva, Verdana, sans-serif; background-color: #0d1117; color: #c9d1d9; padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto; border: 1px solid #30363d; line-height: 1.6;">';
      htmlBody += '<h2 style="color: #58a6ff; border-bottom: 1px solid #30363d; padding-bottom: 10px; margin-top: 0; font-size: 1.5em; display: flex; align-items: center; gap: 8px;">📅 Tomorrow\'s Class Schedule</h2>';
      htmlBody += '<p style="font-size: 1.05em; color: #f0f6fc;">Hi <strong>' + name + '</strong>,</p>';
      htmlBody += '<p style="color: #8b949e;">Please find your personalized academic timetable for tomorrow, <strong>' + formattedDate + '</strong>.</p>';

      if (myClasses.length > 0) {
        for (var i = 0; i < myClasses.length; i++) {
          var c = myClasses[i];

          htmlBody += '<div style="background-color: #21262d; border: 1px solid #30363d; border-radius: 6px; padding: 15px; margin-bottom: 12px;">';
          htmlBody += '<div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #30363d; padding-bottom: 8px; margin-bottom: 8px;">';
          htmlBody += '<span style="font-weight: bold; color: #58a6ff; font-size: 1.1em;">' + c.slot + '</span>';
          htmlBody += '<span style="background-color: #388bfd26; color: #58a6ff; padding: 3px 10px; border-radius: 12px; font-size: 0.8em; font-weight: bold; text-transform: uppercase;">' + c.courseId + '</span>';
          htmlBody += '</div>';
          htmlBody += '<div style="font-size: 1.1em; font-weight: bold; margin-bottom: 6px; color: #f0f6fc;">' + c.subject + '</div>';
          htmlBody += '<div style="font-size: 0.9em; color: #8b949e;">';
          htmlBody += 'Room: <strong style="color: #c9d1d9;">' + c.room + '</strong> &nbsp;|&nbsp; Instructor: <strong style="color: #c9d1d9;">' + c.instructor + '</strong>';
          htmlBody += '</div>';
          htmlBody += '</div>';
        }
      } else {
        htmlBody += '<div style="background-color: #161b22; border: 1px dashed #30363d; border-radius: 6px; padding: 25px; text-align: center; color: #8b949e; font-size: 1.1em; margin: 18px 0;">';
        htmlBody += '🎉 <strong>0 classes scheduled!</strong> Enjoy your day off.';
        htmlBody += '</div>';
      }

      htmlBody += '<p style="font-style: italic; color: #8b949e; margin-top: 15px; background: #161b22; padding: 10px; border-radius: 6px;">💡 ' + quote + '</p>';
      htmlBody += '<p style="margin-top: 25px; font-size: 0.9em; color: #8b949e; border-top: 1px solid #30363d; padding-top: 15px;">';
      htmlBody += 'Regards,<br>';
      htmlBody += '<strong style="color: #f0f6fc;">Wazir Strategy & Consulting Club</strong>';
      htmlBody += '</p>';
      htmlBody += '</div>';

      var subjectLine = "TimeTable | " + name + " | " + dateKey;

      MailApp.sendEmail({
        to: email,
        subject: subjectLine,
        htmlBody: htmlBody,
        name: "Wazir Family"
      });

      Logger.log("Emailed " + name + " (" + email + ") successfully.");
    }
  } catch (err) {
    Logger.log("Error in sendDailyScheduleEmails: " + err.toString());
  }
}

function setupHourlySyncTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'syncTimetableToSupabase') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger('syncTimetableToSupabase')
    .timeBased()
    .everyHours(1)
    .create();
  Logger.log("Successfully created hourly live sheet sync trigger!");
}

function setupDailyEmailTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'sendDailyScheduleEmails') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger('sendDailyScheduleEmails')
    .timeBased()
    .everyDays(1)
    .atHour(18)
    .create();
  Logger.log("Successfully created daily evening email trigger!");
}
