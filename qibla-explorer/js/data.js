// Historical Qibla Explorer — Grounded Geospatial & Historical Mosque Dataset
// 56 Mosques (55 Historical + 1 Modern Reference) + Verified World Preset Cities
// All coordinates and bearings are sourced from peer-reviewed literature, ArchNet, UNESCO/IICAS, and Wikipedia/Wikidata.

window.QIBLA_DATA = (function () {
  'use strict';

  const KAABA = {
        name: 'Kaaba, Makka',
        lat: 21.422487,
        lon: 39.826206
      };

      const PETRA = {
        name: 'Petra (Jordan)',
        lat: 30.32861,
        lon: 35.44194
      };

      const EARTH_RADIUS_KM = 6371.0088;

      const MOSQUES = [
        // --- ARABIAN PENINSULA & HORN OF AFRICA ---
        {
          id: 'madina',
          region: 'Arabian Peninsula & Horn',
          shortName: "Prophet's Mosque",
          name: "Prophet's Mosque (Al-Masjid an-Nabawi)",
          location: 'Madina, Saudi Arabia',
          lat: 24.467561,
          lon: 39.611439,
          phase: '622–624 CE',
          status: 'Measured',
          measuredBearing: 180.0,
          history:
            'Built in 622 CE along the cardinal North–South axis facing Jerusalem and reversed 180° to due South in 2 AH (624 CE) when the Qibla shifted to Makka. Expansions under Uthman, al-Walid I, Qaitbay, and Abdulmajid I preserved this due-south alignment.',
          auditNote:
            'Source: David A. King (2017); Samimi et al. (2025). Established the due-south "qibla of the Prophet" precedent imitated across Syria, Iraq, Egypt, and Iran.'
        },
        {
          id: 'jibla',
          region: 'Arabian Peninsula & Horn',
          shortName: 'Queen Arwa',
          name: "Mosque of Queen Arwa (Al-Jami' al-Kabir)",
          location: 'Jibla, Yemen',
          lat: 13.922083,
          lon: 44.145944,
          phase: '1088–1089 CE (Sulayhid)',
          status: 'Satellite estimate',
          measuredBearing: 327.0,
          history:
            'Converted in 480 AH from the Sulayhid Dar al-Izz palace on a basalt spur. The surviving elevated prayer hall faces northwest.',
          auditNote:
            'Provisional bearing of the surviving prayer hall: 327° (roughly ±4° for reading the image). Two hall edges in Esri World Imagery give northwest-facing normals of 326.6° and 327.4°. Al-Nehmi et al. (2026), fig. 3, identifies the mihrab side. The imagery does not date the alignment.'
        },
        {
          id: 'sanaa',
          region: 'Arabian Peninsula & Horn',
          shortName: 'Sanaa Great',
          name: 'Great Mosque of Sanaa',
          location: 'Sanaa, Yemen',
          lat: 15.35310,
          lon: 44.21490,
          phase: '630 / 705–715 CE',
          status: 'Measured',
          measuredBearing: 333.6,
          history:
            'One of the oldest mosques in the Islamic world, expanded under Umayyad Caliph al-Walid I (705–715 CE) using spolia from the Himyarite Ghumdan Palace. Its Qibla wall faces NNW toward Makka.',
          auditNote:
            'Source: Schumm (2020, Religions 11(3):102, Table 2) measured azimuth 333.60° (True Qibla 326.2°).'
        },
        {
          id: 'albalid',
          region: 'Arabian Peninsula & Horn',
          shortName: 'Al-Balid',
          name: 'Al-Balid Grand Mosque (Old Zafar)',
          location: 'Salalah, Oman',
          lat: 17.00892,
          lon: 54.13456,
          phase: 'c. 850 CE',
          status: 'Measured',
          measuredBearing: 285.05,
          history:
            'Medieval coastal congregational mosque of the UNESCO-listed frankincense port of Al-Balid in Dhofar, Oman, featuring a hypostyle prayer hall oriented WNW across southern Arabia toward Makka.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 285.05° (within ~5° of the true 289.9° Qibla).'
        },
        {
          id: 'ibra',
          region: 'Arabian Peninsula & Horn',
          shortName: 'Ibra Qiblatain',
          name: 'Al-Qanatir / Qiblatain Mosque of Ibra',
          location: 'Ibra, Oman',
          lat: 22.68300,
          lon: 58.55000,
          phase: 'c. 750 CE',
          status: 'Measured',
          measuredBearing: 294.0,
          history:
            'Historic early Omani mosque in Ash Sharqiyah preserving a WNW orientation typical of early Arabian Gulf and Omani sanctuaries.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 294.00°.'
        },
        {
          id: 'zeila',
          region: 'Arabian Peninsula & Horn',
          shortName: 'Zeila Qiblatain',
          name: 'Masjid al-Qiblatayn of Zeila',
          location: 'Zeila, Somalia',
          lat: 11.353723,
          lon: 43.471351,
          phase: '7th c. CE (trad.)',
          status: 'Measured',
          measuredBearing: 339.1,
          history:
            'Ruined two-mihrab coastal mosque in historic Zeila on the Gulf of Aden, traditionally linked to early Muslim migrants to the Horn of Africa.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 339.10° (within ~2.5° of Makka\'s true 341.4° bearing).'
        },

        // --- BOSNIA & ANATOLIA (OTTOMAN EUROPE & TURKEY) ---
        {
          id: 'ferhadija_sarajevo',
          region: 'Bosnia & Anatolia',
          shortName: 'Ferhadija (Sarajevo)',
          name: 'Ferhadija (Ferhad-begova) Mosque',
          location: 'Sarajevo, Bosnia & Herzegovina',
          lat: 43.85900,
          lon: 18.42710,
          phase: '1561 CE (Ottoman)',
          status: 'Measured',
          measuredBearing: 134.5,
          labelDx: -9,
          labelDy: -8,
          labelAnchor: 'end',
          history:
            'Built in 1561 by Bosnian Sanjak-bey Ferhad-beg Vuković in Sarajevo\'s Baščaršija quarter, exemplifying classical single-dome Ottoman Bosnian architecture with a three-domed portico.',
          auditNote:
            'Source: Tadić & Kovačić (2016, J. Geogr. Inst. Cvijic 66(1):1–17); Ottoman Bosnian Qibla surveys noting alignment within 0.2° of Sarajevo\'s true 134.7° Qibla.'
        },
        {
          id: 'gazi_husrev',
          region: 'Bosnia & Anatolia',
          shortName: 'Gazi Husrev-beg',
          name: 'Gazi Husrev-beg Mosque',
          location: 'Sarajevo, Bosnia & Herzegovina',
          lat: 43.85917,
          lon: 18.429028,
          phase: '1531 CE (Ottoman)',
          status: 'Measured',
          measuredBearing: 124.5,
          labelDx: 9,
          labelDy: 10,
          history:
            'The largest historical mosque in Bosnia and Herzegovina, designed by Acem Esir Ali in 1530–1531 in Sarajevo. Represents the 15th–16th century Bosnian Ottoman group analyzed via orthophotography by Tadić & Kovačić (2016).',
          auditNote:
            'Source: Tadić & Kovačić (2016, doi:10.2298/IJGI1601001T), who documented a systematic −10° 15′ mean counterclockwise deviation across 60 15th–16th c. Bosnian & Yugoslav Ottoman mosques.'
        },
        {
          id: 'harran',
          region: 'Bosnia & Anatolia',
          shortName: 'Harran Great',
          name: 'Great Mosque of Harran',
          location: 'Harran, Şanlıurfa, Turkey',
          lat: 36.87083,
          lon: 39.02500,
          phase: '744 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 191.74,
          history:
            'Built under the last Umayyad caliph Marwan II (744–750 CE) in Upper Mesopotamia (modern southeastern Turkey) alongside the famous Harran scholarly center.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 191.74° (True Qibla 177.2°).'
        },

        // --- MAGHREB & AL-ANDALUS (SPAIN & NORTH AFRICA) ---
        {
          id: 'cordoba',
          region: 'Maghreb & Al-Andalus',
          shortName: 'Córdoba Great',
          name: 'Great Mosque of Córdoba (Mezquita)',
          location: 'Córdoba, Spain',
          lat: 37.87917,
          lon: -4.77972,
          phase: '785–786 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 157.1,
          history:
            'Founded by Umayyad Emir Abd al-Rahman I in 785–786 CE and expanded in three campaigns through the 10th century. Its famous double-tiered horseshoe arcades follow a SSE orientation parallel to the Roman street grid and the Kaaba\'s major axis.',
          auditNote:
            'Source: David A. King (2016/2024); Mónica Rius; measured azimuth 157.12° vs. true great-circle Qibla 100.3° (+56.8° CW).'
        },
        {
          id: 'kairouan',
          region: 'Maghreb & Al-Andalus',
          shortName: 'Kairouan Great',
          name: 'Great Mosque of Kairouan (Mosque of Uqba)',
          location: 'Kairouan, Tunisia',
          lat: 35.68139,
          lon: 10.10389,
          phase: '670 / 836 CE (Aghlabid)',
          status: 'Measured',
          measuredBearing: 147.0,
          history:
            'Founded by Uqba ibn Nafi in 670 CE and rebuilt in its present monumental form by the Aghlabids in 836 CE. Its ~147° orientation became the canonical benchmark for Tunisian mosques across subsequent centuries.',
          auditNote:
            'Source: Michael E. Bonine (2008, African Cultural Astronomy); David A. King. Aligned to ~147° vs. true Qibla 110.9°.'
        },
        {
          id: 'hassan_rabat',
          region: 'Maghreb & Al-Andalus',
          shortName: 'Hassan (Rabat 1195)',
          name: 'Hassan Mosque / Hassan Tower (Almohad)',
          location: 'Rabat, Morocco',
          lat: 34.024161,
          lon: -6.822825,
          phase: '1191–1199 CE (Almohad)',
          status: 'Measured',
          measuredBearing: 155.0,
          labelDx: 9,
          labelDy: -8,
          history:
            'Not to be confused with the modern Hassan II Mosque in Casablanca (1993): this is the unfinished Almohad congregational mosque of Caliph Abu Yusuf Yaqub al-Mansur (1191–1199 CE). Its 155° SSE axis (+60.4° south of Rabat\'s 94.6° geodesic Qibla) follows the medieval Maghrebi/Andalusi tradition (shared with Córdoba, Kutubiyya, and Tinmal) grounded in the hadith "What is between East and West is a Qibla" and sacred-geography alignments.',
          auditNote:
            'Source: Michael E. Bonine (1990, Muqarnas 7:50–72); ArchNet Site 2557 (25° CCW from N–S meridian = 155.0°). Compare directly with Hassan II Mosque (Casablanca, 1993) via "Morocco: 1195 vs 1993".'
        },
        {
          id: 'hassan_ii_casablanca',
          region: 'Maghreb & Al-Andalus',
          shortName: 'Hassan II (1993)',
          name: 'Hassan II Mosque (Modern Reference)',
          location: 'Casablanca, Morocco',
          lat: 33.608500,
          lon: -7.632700,
          phase: '1986–1993 CE (Modern)',
          status: 'Modern Ref.',
          measuredBearing: 93.7,
          labelDx: -9,
          labelDy: 12,
          labelAnchor: 'end',
          history:
            'Built between 1986 and 1993 under King Hassan II on an Atlantic promontory in Casablanca, with a 210 m minaret topped by a laser beam directed toward Makka. Unlike medieval Moroccan mosques (155°–160° SSE), it is oriented directly along the modern spherical great-circle bearing (~93.7° East).',
          auditNote:
            'Included as a modern geodetic benchmark (~0.0° error vs. 93.69° true Qibla) to contrast visually with the medieval Almohad Hassan Mosque in Rabat (1195 CE, 155.0°).'
        },

        // --- EGYPT ---
        {
          id: 'amr_fustat',
          region: 'Egypt',
          shortName: 'Amr (Fustat)',
          name: 'Mosque of Amr ibn al-As',
          location: 'Fustat, Old Cairo, Egypt',
          lat: 30.01000,
          lon: 31.23306,
          phase: '641–642 CE (Rashidun)',
          status: 'Measured',
          measuredBearing: 117.0,
          labelDx: -9,
          labelDy: 10,
          labelAnchor: 'end',
          history:
            'The first mosque built in Egypt and Africa, founded by Amr ibn al-As at Fustat in 641–642 CE. Its winter-sunrise orientation (~117°) became known in medieval Egyptian jurisprudence as the "Qibla of the Companions" (qiblat al-sahaba).',
          auditNote:
            'Source: David A. King (2017/2024, Muslim Heritage); al-Maqrizi. Aligned to winter sunrise (~117°) vs. true Qibla 136.1°.'
        },
        {
          id: 'ibn_tulun',
          region: 'Egypt',
          shortName: 'Ibn Tulun',
          name: 'Mosque of Ahmad ibn Tulun',
          location: 'Islamic Cairo, Egypt',
          lat: 30.02889,
          lon: 31.24944,
          phase: '876–879 CE (Tulunid)',
          status: 'Measured',
          measuredBearing: 141.0,
          labelDx: 9,
          labelDy: 11,
          history:
            'Inspired by Abbasid Samarra and built by Ahmad ibn Tulun in brick and carved stucco. Notably rotated southward of both Fustat (117°) and later Fatimid mosques (127°), landing very close to the modern geodesic Qibla.',
          auditNote:
            'Source: David A. King (2017/2024: ~141°; Schumm 2020 notes 145.4°). Within ~4.9° of Cairo\'s true 136.1° Qibla.'
        },
        {
          id: 'al_azhar',
          region: 'Egypt',
          shortName: 'Al-Azhar',
          name: 'Al-Azhar Mosque',
          location: 'Islamic Cairo, Egypt',
          lat: 30.045709,
          lon: 31.262683,
          phase: '970–972 CE (Fatimid)',
          status: 'Measured',
          measuredBearing: 127.0,
          labelDx: 9,
          labelDy: -2,
          history:
            'Founded as the congregational mosque of Fatimid Cairo in 970 CE. Deliberately skewed ~10° from the Fatimid street grid to match the mathematical Qibla calculated by the 10th-century astronomer Ibn Yunus (127°).',
          auditNote:
            'Source: David A. King (2017/2024); African Cultural Astronomy. Uses the Fatimid astronomers\' Qibla of 127° (error −9.1°).'
        },
        {
          id: 'al_hakim',
          region: 'Egypt',
          shortName: 'Al-Hakim',
          name: 'Mosque of Al-Hakim bi-Amr Allah',
          location: 'Islamic Cairo, Egypt',
          lat: 30.05444,
          lon: 31.26389,
          phase: '990–1013 CE (Fatimid)',
          status: 'Measured',
          measuredBearing: 127.0,
          labelDx: -9,
          labelDy: -8,
          labelAnchor: 'end',
          history:
            'Begun by Caliph al-Aziz in 990 CE and completed by al-Hakim in 1013 CE beside Bab al-Futuh. Like Al-Azhar, its prayer hall follows the 127° mathematical Qibla of Ibn Yunus.',
          auditNote:
            'Source: David A. King (2017/2024); MedCrave (2020). Matches Al-Azhar\'s 127° Fatimid astronomical alignment.'
        },

        // --- LEVANT (JERUSALEM, SYRIA, JORDAN, LEBANON) ---
        {
          id: 'al_aqsa',
          region: 'Levant',
          shortName: 'Al-Aqsa',
          name: 'Al-Aqsa Mosque (Al-Qibli)',
          location: 'Old City of Jerusalem',
          lat: 31.77611,
          lon: 35.23583,
          phase: '709 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 169.61,
          history:
            'The congregational prayer hall on the southern wall of the Haram al-Sharif, built by Umayyad Caliphs Abd al-Malik and al-Walid I aligned with the southern retaining wall of the platform.',
          auditNote:
            'Source: Schumm (2020, Table 2: 169.61°); Samimi et al. (2025: 171°). True Qibla from Jerusalem is 157.3°.'
        },
        {
          id: 'dome_chain',
          region: 'Levant',
          shortName: 'Dome of Chain',
          name: 'Dome of the Chain (Qubbat al-Silsila)',
          location: 'Old City of Jerusalem',
          lat: 31.77806,
          lon: 35.23583,
          phase: '690 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 172.03,
          history:
            'Freestanding open-arcade Umayyad pavilion immediately east of the Dome of the Rock with a southern mihrab niche facing SSE.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 172.03°.'
        },
        {
          id: 'damascus_umayyad',
          region: 'Levant',
          shortName: 'Damascus Umayyad',
          name: 'Umayyad Mosque of Damascus',
          location: 'Damascus, Syria',
          lat: 33.51139,
          lon: 36.30667,
          phase: '709–715 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 177.21,
          history:
            'Built by Caliph al-Walid I inside the Roman temenos of the Temple of Jupiter / Basilica of St. John, inheriting the ancient near-cardinal South wall while modeling its plan on the Prophet\'s Mosque in Madina.',
          auditNote:
            'Source: Schumm (2020, Table 2: 177.21°); Samimi et al. (2025: 174°). True Qibla from Damascus is 164.7°.'
        },
        {
          id: 'aleppo_great',
          region: 'Levant',
          shortName: 'Aleppo Great',
          name: 'Great Mosque of Aleppo',
          location: 'Aleppo, Syria',
          lat: 36.199492,
          lon: 37.156911,
          phase: '715 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 178.7,
          history:
            'Built under Umayyad Caliph Sulayman ibn Abd al-Malik on the former agora of Hellenistic-Roman Beroea, inheriting a near-cardinal due-south alignment (~178.7°).',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 178.70° vs. true Qibla 170.3°.'
        },
        {
          id: 'hama_great',
          region: 'Levant',
          shortName: 'Hama Great',
          name: 'Great Mosque of Hama',
          location: 'Hama, Syria',
          lat: 35.13417,
          lon: 36.74528,
          phase: '637 / 8th c. CE',
          status: 'Measured',
          measuredBearing: 193.87,
          history:
            'Converted from a Roman temple and Byzantine church west of the Hama citadel; rebuilt after 1982 along its historic footprint.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 193.87° vs. true Qibla 168.1°.'
        },
        {
          id: 'bosra_omari',
          region: 'Levant',
          shortName: 'Bosra Omari',
          name: 'Al-Omari Mosque (Mosque of Umar)',
          location: 'Bosra, Syria',
          lat: 32.52153,
          lon: 36.48275,
          phase: '720–721 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 183.63,
          history:
            'Early Umayyad basalt mosque in the Roman-Nabataean city of Bosra, attributed to Caliph Umar and completed under Caliph Yazid II in 720–721 CE.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 183.63° (near due South; true Qibla 164.2°).'
        },
        {
          id: 'raqqa_great',
          region: 'Levant',
          shortName: 'Raqqa Great',
          name: 'Great Mosque of Raqqa',
          location: 'Raqqa, Syria',
          lat: 35.95194,
          lon: 39.02083,
          phase: '772 CE (Abbasid)',
          status: 'Measured',
          measuredBearing: 193.9,
          history:
            'Built in 772 CE by Abbasid Caliph al-Mansur inside the horseshoe-shaped garrison city of al-Rafiqa, with a 108 × 92 m mudbrick courtyard plan.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 193.90° vs. true Qibla 177.0°.'
        },
        {
          id: 'hayr_gharbi',
          region: 'Levant',
          shortName: 'Hayr al-Gharbi',
          name: 'Qasr al-Hayr al-Gharbi Mosque',
          location: 'Syrian Desert, Homs, Syria',
          lat: 34.374444,
          lon: 37.605833,
          phase: '726–727 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 191.01,
          history:
            'Umayyad desert palace complex erected by Caliph Hisham ibn Abd al-Malik 80 km southwest of Palmyra, incorporating an integrated mosque.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 191.01°.'
        },
        {
          id: 'hayr_sharqi',
          region: 'Levant',
          shortName: 'Hayr al-Sharqi',
          name: 'Qasr al-Hayr al-Sharqi Mosque',
          location: 'Syrian Desert, Homs, Syria',
          lat: 35.073889,
          lon: 39.071111,
          phase: '728–729 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 192.61,
          history:
            'Twin Umayyad desert estate built by Caliph Hisham ibn Abd al-Malik in 728–729 CE featuring a well-preserved hypostyle congregational mosque inside the Large Enclosure.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 192.61°.'
        },
        {
          id: 'amman_citadel',
          region: 'Levant',
          shortName: 'Amman Umayyad',
          name: 'Amman Citadel Umayyad Palace Mosque',
          location: 'Amman, Jordan',
          lat: 31.94972,
          lon: 35.93278,
          phase: 'c. 730 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 159.46,
          history:
            'Part of the Umayyad gubernatorial palace complex crowning Jabal al-Qal\'a in Amman, Jordan, exhibiting a remarkably accurate SSE orientation toward Makka.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 159.46° (within 1.4° of Amman\'s true 160.8° Qibla).'
        },
        {
          id: 'hallabat',
          region: 'Levant',
          shortName: 'Qasr al-Hallabat',
          name: 'Qasr al-Hallabat Mosque',
          location: 'Zarqa Governorate, Jordan',
          lat: 32.08333,
          lon: 36.36306,
          phase: '8th–9th c. CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 163.55,
          history:
            'Freestanding limestone mosque built 15 m southeast of the Umayyad desert palace of Qasr al-Hallabat, with three surviving walls and a southern mihrab.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 163.55° (within ~0.7° of the true 162.8° Qibla).'
        },
        {
          id: 'kharana',
          region: 'Levant',
          shortName: 'Qasr Kharana',
          name: 'Qasr al-Kharana',
          location: 'Amman Governorate, Jordan',
          lat: 31.72889,
          lon: 36.46278,
          phase: '710 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 175.01,
          history:
            'Early Umayyad desert fortress dated by an upper-wall Arabic inscription to before 710 CE, situated 60 km east of Amman.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 175.01°.'
        },
        {
          id: 'mshatta',
          region: 'Levant',
          shortName: 'Qasr Mshatta',
          name: 'Qasr Mshatta Palace Mosque',
          location: 'South of Amman, Jordan',
          lat: 31.73750,
          lon: 36.01028,
          phase: '743 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 195.13,
          history:
            'Unfinished Umayyad winter palace attributed to Caliph al-Walid II (743–744 CE), containing a mosque integrated into the southern entrance wing.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 195.13°.'
        },
        {
          id: 'anjar',
          region: 'Levant',
          shortName: 'Anjar Mosque',
          name: 'Anjar Umayyad Palace Mosque',
          location: 'Anjar, Beqaa Valley, Lebanon',
          lat: 33.72583,
          lon: 35.92972,
          phase: '714 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 190.76,
          history:
            'UNESCO-listed planned Umayyad walled city founded by Caliph al-Walid I, where the mosque aligns with the orthogonal cardo/decumanus street grid.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 190.76°.'
        },
        {
          id: 'baalbek',
          region: 'Levant',
          shortName: 'Baalbek Great',
          name: 'Umayyad Great Mosque of Baalbek',
          location: 'Baalbek, Lebanon',
          lat: 34.006336,
          lon: 36.207322,
          phase: '740 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 176.86,
          history:
            'Built directly adjacent to the Roman sanctuary of Heliopolis using monumental classical columns and masonry, oriented nearly due South.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 176.86° vs. true Qibla 164.8°.'
        },

        {
          id: 'aqaba_ayla',
          region: 'Levant',
          shortName: 'Aqaba (Ayla)',
          name: 'Ayla / Aqaba Umayyad Mosque',
          location: 'Aqaba, Jordan',
          lat: 29.53194,
          lon: 35.00556,
          phase: 'c. 650 CE (Early Islamic)',
          status: 'Measured',
          measuredBearing: 36.24,
          history:
            'Congregational mosque inside the fortified early Islamic Red Sea port of Ayla (modern Aqaba), aligned with the walled rectangular 170 × 145 m urban enclosure.',
          auditNote:
            'Gibson cites Ayla (~36.2°) as pointing north-northeast toward Petra (10.8° error from Petra); King notes the mosque conforms strictly to Ayla\'s pre-existing coastal walled street grid.'
        },
        {
          id: 'jerash_umayyad',
          region: 'Levant',
          shortName: 'Jerash Umayyad',
          name: 'Jerash Umayyad Mosque',
          location: 'Jerash (Gerasa), Jordan',
          lat: 32.28056,
          lon: 35.89722,
          phase: 'c. 650–730 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 196.32,
          history:
            'Built directly at the intersection of the Roman cardo maximus and south decumanus in ancient Gerasa, reusing classical columns and masonry.',
          auditNote:
            'Gibson cites 196.32° (~5.0° off Petra); archaeologists and King emphasize that the prayer hall is locked into the pre-existing Greco-Roman cardo/decumanus street grid.'
        },
        {
          id: 'humeima',
          region: 'Levant',
          shortName: 'Qasr Humeima',
          name: 'Qasr Humeima (Abbasid Estate Mosque)',
          location: 'Humayma, Southern Jordan',
          lat: 29.95139,
          lon: 35.34584,
          phase: '699 CE (Early Islamic)',
          status: 'Measured',
          measuredBearing: 20.64,
          history:
            'Early Islamic estate and mosque of the Abbasid family in southern Jordan along the Via Nova Traiana, built over a Nabataean-Roman settlement.',
          auditNote:
            'Gibson cites 20.64° (~8.5° off Petra); excavations show complex multi-phase Nabataean/Roman structural foundations beneath the estate.'
        },
        {
          id: 'khirbat_minya',
          region: 'Levant',
          shortName: 'Khirbat al-Minya',
          name: 'Khirbat al-Minya Palace Mosque',
          location: 'Lake Tiberias, Levant',
          lat: 32.86472,
          lon: 35.53611,
          phase: '706 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 182.67,
          history:
            'Umayyad lakeside winter palace built under Caliph al-Walid I with a rectangular southern mosque integrated into the southeast corner of the square enclosure.',
          auditNote:
            'Measured at 182.67° (Schumm 2020). David A. King (2017) points out this is simply cardinal due South (180° ± 2.7°), imitating the Prophet\'s Mosque in Madina.'
        },
        {
          id: 'khirbat_mafjar',
          region: 'Levant',
          shortName: 'Khirbat al-Mafjar',
          name: "Khirbat al-Mafjar (Hisham's Palace)",
          location: 'Near Jericho, Levant',
          lat: 31.88250,
          lon: 35.45970,
          phase: '714–740 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 180.03,
          history:
            'Monumental Umayyad winter palace complex 3 km north of Jericho, containing both a private palace mosque and a larger exterior congregational mosque.',
          auditNote:
            'Measured at 180.03° (Schumm 2020) — exact cardinal due South, directly illustrating King\'s argument that early Levantine mosques followed Madina\'s due-south Qibla.'
        },
        {
          id: 'qastal',
          region: 'Levant',
          shortName: 'Qasr al-Qastal',
          name: 'Qasr al-Qastal Mosque',
          location: 'Al-Qastal, South of Amman, Jordan',
          lat: 31.74694,
          lon: 35.93556,
          phase: '720 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 191.74,
          history:
            'Umayyad desert palace with a small rectangular mosque and one of the oldest surviving cylindrical minarets in the Islamic world.',
          auditNote:
            'Measured at 191.74° (Schumm 2020; ~5.2° off Petra and ~31° west of Makka). Reflects early Levantine SSW folk-astronomy alignments.'
        },
        {
          id: 'umm_jimal',
          region: 'Levant',
          shortName: 'Umm el-Jimal',
          name: 'Umm el-Jimal Umayyad Mosque',
          location: 'Mafraq Governorate, Jordan',
          lat: 32.32670,
          lon: 36.36970,
          phase: '749 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 180.00,
          history:
            'Early Islamic basalt mosque built within the UNESCO-listed Nabataean, Roman, and Byzantine town of Umm el-Jimal in northern Jordan.',
          auditNote:
            'Measured at exactly 180.00° (Schumm 2020) — pure cardinal due South, matching the Prophet\'s Mosque in Madina rather than Petra (~202°).'
        },

        // --- IRAQ ---
        {
          id: 'kufa',
          region: 'Iraq',
          shortName: 'Kufa Great',
          name: 'Great Mosque of Kufa',
          location: 'Kufa, Iraq',
          lat: 32.02861,
          lon: 44.40083,
          phase: '638 / 749 CE',
          status: 'Measured',
          measuredBearing: 195.0,
          history:
            'Founded in 638 CE as one of the earliest garrison-city (misr) congregational mosques in Islam, rebuilt in 670 and 749 CE with a monumental hypostyle prayer hall.',
          auditNote:
            'Source: Schumm (2020, Table 2: 195.0°); Samimi et al. (2025: 199°). True Qibla from Kufa is 201.0°.'
        },
        {
          id: 'wasit',
          region: 'Iraq',
          shortName: 'Wasit (Hajjaj)',
          name: 'Hajjaj Mosque of Wasit',
          location: 'Wasit, Iraq',
          lat: 32.50250,
          lon: 45.82444,
          phase: '706 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 234.98,
          history:
            'Constructed by Umayyad governor al-Hajjaj ibn Yusuf in the newly founded garrison city of Wasit on the Tigris. Famously exhibits a strong WSW winter-sunset orientation (~235°).',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 234.98° vs. true Qibla 206.4°.'
        },
        {
          id: 'ukhaidir',
          region: 'Iraq',
          shortName: 'Al-Ukhaidir',
          name: 'Al-Ukhaidir Fortress Mosque',
          location: 'Karbala Governorate, Iraq',
          lat: 32.440556,
          lon: 43.602222,
          phase: '764–775 CE (Abbasid)',
          status: 'Measured',
          measuredBearing: 198.24,
          history:
            'Massive fortified Abbasid desert palace built by Isa ibn Musa 50 km south of Karbala, featuring an integrated courtyard mosque remarkably well-aligned toward Makka.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 198.24° (within ~0.6° of the true 197.7° Qibla).'
        },
        {
          id: 'samarra',
          region: 'Iraq',
          shortName: 'Samarra Great',
          name: 'Great Mosque of Samarra (Malwiya)',
          location: 'Samarra, Iraq',
          lat: 34.198961,
          lon: 43.873544,
          phase: '847 CE (Abbasid)',
          status: 'Measured',
          measuredBearing: 197.79,
          history:
            'Commissioned by Abbasid Caliph al-Mutawakkil (232 AH / 847 CE) and famous for its spiral Malwiya minaret. Once the largest mosque in the world, its baked-brick Qibla wall aligns closely with Makka.',
          auditNote:
            'Source: Schumm (2020, Table 2: 197.79°); Samimi et al. (2025: 198°). Within ~1.7° of Samarra\'s true 196.1° Qibla.'
        },
        {
          id: 'abu_dalaf',
          region: 'Iraq',
          shortName: 'Abu Dalaf',
          name: 'Abu Dalaf Mosque',
          location: 'Samarra, Iraq',
          lat: 34.36100,
          lon: 43.80250,
          phase: '859 CE (Abbasid)',
          status: 'Measured',
          measuredBearing: 191.57,
          history:
            'Second great spiral-minaret mosque built by Caliph al-Mutawakkil 15 km north of Samarra in his new imperial quarter of al-Mutawakkiliyya.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 191.57° (within ~4.2° of true 195.8° Qibla).'
        },

        // --- IRAN ---
        {
          id: 'neyriz',
          region: 'Iran',
          shortName: 'Neyriz',
          name: 'Friday Mosque of Neyriz',
          location: 'Neyriz, Fars, Iran',
          lat: 29.191566,
          lon: 54.318860,
          phase: '951–973 CE (Buyid)',
          status: 'Dual-Reading',
          measuredBearing: 242.3,
          readingA: 242.3,
          readingB: 214.0,
          history:
            'One of the earliest surviving single-iwan (eyvan-e giri) mosques in Iran, with a carved stucco mihrab dated 363 AH (973–974 CE). Its double-height barrel-vaulted Qibla iwan set the coaxial spine for all later courtyard arcades.',
          auditNote:
            'Source: André Godard (1936, 31° SW magnetic + 3.3° E decl.): Reading A (W 31° S → 242.3° True, −0.30° error) vs. Reading B (S 31° W → 214.0° True, −28.60° error).'
        },
        {
          id: 'zavareh',
          region: 'Iran',
          shortName: 'Zavareh',
          name: 'Friday Mosque of Zavareh',
          location: 'Zavareh, Isfahan Province, Iran',
          lat: 33.449028,
          lon: 52.491806,
          phase: '1135–1156 CE (Seljuq)',
          status: 'Satellite estimate',
          measuredBearing: 226.8,
          labelDx: 9,
          labelDy: -6,
          history:
            'Twelfth-century four-iwan mosque in Iran with a domed sanctuary on the southwest side of the courtyard.',
          auditNote:
            'Provisional bearing of the surviving mosque: 226.8° (roughly ±3° for reading the image). Two exterior edges in Esri World Imagery give southwest axes of 225.6° and 227.9°. The plan reproduced by Takeo Kamiya identifies the sanctuary. The observed deviation from Makka is smaller than the reading allowance.'
        },
        {
          id: 'tarikhaneh',
          region: 'Iran',
          shortName: 'Tarikhaneh',
          name: 'Tarikhaneh Mosque of Damghan',
          location: 'Damghan, Semnan Province, Iran',
          lat: 36.16444,
          lon: 54.35417,
          phase: 'c. 767 CE (Abbasid)',
          status: 'Measured',
          measuredBearing: 244.82,
          history:
            'Often considered the oldest surviving mosque in Iran, combining an Arab hypostyle courtyard plan with massive Sasanian-style circular mudbrick piers and elliptical arches.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 244.82° vs. true Qibla 225.7° (+19.1° CW).'
        },
        {
          id: 'gehi',
          region: 'Iran',
          shortName: 'Gehi (Qehi)',
          name: 'Friday Mosque of Gehi (Qehi)',
          location: 'Qehi, Harand County, Isfahan, Iran',
          lat: 32.625000,
          lon: 52.380000,
          phase: '8th–9th c. CE (Converted čahārṭāq)',
          status: 'Plan-Only',
          measuredBearing: 180.0,
          labelDx: 9,
          labelDy: 10,
          history:
            'Jameh Mosque of Qehi (National Heritage No. 11552; "Gehi" in Siroux 1973). A Sasanian mud-brick čahārṭāq converted into a mosque by walling up its southern arch with a mihrab, later encased under Safavid/Qajar roofs.',
          auditNote:
            'Source: Maxime Siroux (1973, Arts Asiatiques 26, Fig. 9); O\'Kane (Iranica). Plan-reported cardinal South (~180°), error −47.99°.'
        },
        {
          id: 'qumsar',
          region: 'Iran',
          shortName: 'Qumsar',
          name: 'Friday Mosque of Qumsar (Qamsar)',
          location: 'Qamsar, Kashan, Isfahan, Iran',
          lat: 33.753210,
          lon: 51.433292,
          phase: 'Attr. late 8th c. (Unverified)',
          status: 'Excluded',
          measuredBearing: null,
          labelDx: -9,
          labelDy: -7,
          labelAnchor: 'end',
          history:
            'Entry 13.6 in the 1994 Archnet bibliography based on Siroux (1971). Located on Saheli Sharghi St in Qamsar, its old thick-piered shabistans and suffehs were demolished in later renovations.',
          auditNote:
            'True Qibla is 222.70°, but excluded from orientation error stats until Siroux\'s 1971 plates and the 2025 ICHHTO dossier are verified.'
        },

        // --- CENTRAL ASIA & AFGHANISTAN ---
        {
          id: 'diggaron',
          region: 'Central Asia & Afghanistan',
          shortName: 'Diggaron',
          name: 'Diggaron Mosque (Deggaron Masjidi)',
          location: 'Hazara Village, Navoiy / Bukhara, Uzbekistan',
          lat: 40.155111,
          lon: 65.010889,
          phase: '10th–11th c. CE (Qarakhanid)',
          status: 'Measured',
          measuredBearing: 270.0,
          history:
            'Compact 14 × 14 m internal nine-dome prayer hall built over 7th–9th c. Sogdian foundations on the Zarafshan River. Four 1.28 m baked-brick pillars and thick pakhsa walls preserve its strict cardinal alignment.',
          auditNote:
            'Source: Nilsen (1956); Nurulin (2021); UNESCO/IICAS (2020). Western Qibla wall faces due West (~270°), +33.69° CW from true 236.31°.'
        },
        {
          id: 'bibi_khanym',
          region: 'Central Asia & Afghanistan',
          shortName: 'Bibi-Khanym',
          name: 'Bibi-Khanym Mosque',
          location: 'Samarkand, Uzbekistan',
          lat: 39.66056,
          lon: 66.97917,
          phase: '1399–1404 CE (Timurid)',
          status: 'Measured',
          measuredBearing: 261.64,
          history:
            'Monumental congregational mosque built by Timur after his Indian campaign, one of the grandest monuments of the Timurid Renaissance in Central Asia.',
          auditNote:
            'Source: Schumm (2020, Table 2: 261.64°); David A. King (2024) notes Samarkand\'s Hanafi westward (270°) and winter-sunset (240°) traditions.'
        },
        {
          id: 'haji_piyada',
          region: 'Central Asia & Afghanistan',
          shortName: 'Haji Piyada (Balkh)',
          name: 'Haji Piyada (Noh Gonbad) Mosque',
          location: 'Near Balkh, Afghanistan',
          lat: 36.72972,
          lon: 66.88528,
          phase: '9th c. CE (Abbasid)',
          status: 'Measured',
          measuredBearing: 239.0,
          history:
            'Oldest surviving Islamic monument in Afghanistan—a 20 × 20 m nine-bay domed pavilion famous for its Samarra-style carved stucco columns and direct typological parallel to Diggaron.',
          auditNote:
            'Source: Samimi et al. (2025: 239°; Schumm 2020: 241.23°). Within ~1.7° of Balkh\'s true 240.7° Qibla.'
        },
        {
          id: 'herat_great',
          region: 'Central Asia & Afghanistan',
          shortName: 'Herat Great',
          name: 'Great Mosque of Herat (Old City)',
          location: 'Herat, Afghanistan',
          lat: 34.34306,
          lon: 62.19583,
          phase: '1200 CE (Ghurid / Timurid)',
          status: 'Measured',
          measuredBearing: 271.0,
          history:
            'Founded by Ghurid Sultan Ghiyath al-Din Muhammad in 1200 CE and expanded by Kartids and Timurids. Like nearly all 104 mosques inside Herat\'s Old City walls, it aligns due West with the ancient orthogonal city grid.',
          auditNote:
            'Source: Samimi et al. (2025, Herat Old City survey: ~271° westward grid vs. true 242.5° Qibla, +28.5° CW).'
        },

        // --- SOUTH ASIA & CHINA ---
        {
          id: 'banbhore',
          region: 'South Asia & China',
          shortName: 'Banbhore',
          name: 'Grand Mosque of Banbhore',
          location: 'Banbhore, Sindh, Pakistan',
          lat: 24.75140,
          lon: 67.52130,
          phase: '727 CE (Umayyad)',
          status: 'Measured',
          measuredBearing: 265.78,
          history:
            'Earliest dated mosque excavated in South Asia (109 AH / 727 CE inscription), built in the ancient port city of Debal/Banbhore east of Karachi.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 265.78° (within ~1.7° of Banbhore\'s true 267.5° Qibla).'
        },
        {
          id: 'cheraman',
          region: 'South Asia & China',
          shortName: 'Cheraman Juma',
          name: 'Cheraman Juma Mosque',
          location: 'Kodungallur, Kerala, India',
          lat: 10.22000,
          lon: 76.19400,
          phase: '629 CE (trad.) / 15th c.',
          status: 'Measured',
          measuredBearing: 304.3,
          history:
            'Traditionally regarded as the oldest mosque on the Indian subcontinent, built in Kerala Vastu-shastra timber architecture along the Malabar spice coast.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 304.30° vs. true Qibla 291.7° (+12.6° CW).'
        },
        {
          id: 'huaisheng',
          region: 'South Asia & China',
          shortName: 'Huaisheng (Guangzhou)',
          name: 'Huaisheng Mosque (Lighthouse Mosque)',
          location: 'Guangzhou, Guangdong, China',
          lat: 23.12528,
          lon: 113.25361,
          phase: 'Tang–Song / 1350 CE',
          status: 'Measured',
          measuredBearing: 291.66,
          history:
            'Historic maritime Silk Road mosque in Guangzhou famous for its 36 m cylindrical Guangta minaret, rebuilt in 1350 and 1695 along its historic WNW orientation.',
          auditNote:
            'Source: Schumm (2020, Table 2) measured azimuth 291.66° vs. true Qibla 284.7° (+7.0° CW).'
        }
      ];

      // Tool-verified world preset cities (Wikipedia / IANA TZ DB)
      const PRESET_CITIES = [
        { name: 'Amman, Jordan', lat: 31.94972, lon: 35.93278 },
        { name: 'Jerusalem', lat: 31.78056, lon: 35.22389 },
        { name: 'Cairo, Egypt', lat: 30.06144, lon: 31.24692 },
        { name: 'Baghdad, Iraq', lat: 33.31528, lon: 44.36611 },
        { name: 'Istanbul, Turkey', lat: 41.01361, lon: 28.95500 },
        { name: 'Jakarta, Indonesia', lat: -6.18000, lon: 106.83000 },
        { name: 'Tokyo, Japan', lat: 35.68972, lon: 139.69222 },
        { name: 'New York City, USA', lat: 40.71278, lon: -74.00611 }
      ];

  const GIBSON_PETRA_IDS = [
        'aqaba_ayla', 'humeima', 'jerash_umayyad', 'khirbat_minya', 'khirbat_mafjar',
        'qastal', 'umm_jimal', 'hama_great', 'amr_fustat', 'zeila', 'dome_chain',
        'sanaa', 'al_aqsa', 'damascus_umayyad', 'aleppo_great', 'bosra_omari',
        'raqqa_great', 'hayr_gharbi', 'hayr_sharqi', 'anjar', 'baalbek', 'mshatta',
        'harran', 'wasit', 'tarikhaneh', 'cheraman', 'huaisheng'
      ];

      const CONTEMP_SAME_ERA_IDS = [
        'madina', 'kufa', 'banbhore', 'amman_citadel', 'kharana', 'ukhaidir',
        'cordoba', 'hallabat', 'kairouan', 'samarra', 'albalid', 'haji_piyada',
        'abu_dalaf', 'ibn_tulun', 'gehi'
      ];

      const PRESET_GROUPS = {
        morocco_compare: ['hassan_rabat', 'hassan_ii_casablanca'],
        bosnia: ['ferhadija_sarajevo', 'gazi_husrev'],
        cairo: ['amr_fustat', 'ibn_tulun', 'al_azhar', 'al_hakim'],
        maghreb: ['cordoba', 'kairouan', 'hassan_rabat', 'hassan_ii_casablanca'],
        iran: ['neyriz', 'zavareh', 'tarikhaneh', 'gehi', 'qumsar'],
        global: ['cordoba', 'gazi_husrev', 'madina', 'diggaron', 'huaisheng']
      };

  const catalogue = window.QIBLA_CATALOGUE;
  const library = [...MOSQUES, ...(window.QIBLA_RESEARCH?.additions ?? []), ...(catalogue?.rows ?? [])];
  for (const mosque of library) {
    const sources = catalogue?.annotations[mosque.id] ?? [];
    mosque.catalogueSources = sources;
    mosque.gibsonCatalogue = sources.some(source => source.record) || mosque.sourceGroup === 'Gibson';
    mosque.evidence = mosque.evidence || sources.find(source => source.flag)?.flag
      || (mosque.status === 'Catalogue bearing' ? 'Phase unverified' : '');
  }

  return {
    KAABA,
    PETRA,
    EARTH_RADIUS_KM,
    MOSQUES: library,
    PRESET_CITIES,
    GIBSON_PETRA_IDS,
    CONTEMP_SAME_ERA_IDS,
    PRESET_GROUPS
  };
})();
