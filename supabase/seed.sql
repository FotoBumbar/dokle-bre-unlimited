-- Small starter seed only. Expand through reviewed imports; this is not the 10k production bank.
insert into public.questions(prompt,category,difficulty,rarity,answers,explanation,source_url,source_note,status) values
('Koji je glavni grad Srbije?','Geografija',1,1,array['Beograd'],'Beograd je glavni grad Republike Srbije.','https://www.srbija.gov.rs/','Zvanični portal Vlade Republike Srbije','approved'),
('Koja reka protiče kroz Novi Sad?','Geografija',1,1,array['Dunav'],'Novi Sad leži na Dunavu.','https://www.novisad.rs/','Zvanični sajt Grada Novog Sada','approved'),
('Kako se prezivao Đorđe, vođa Prvog srpskog ustanka?','Istorija',2,2,array['Petrović','Karadjordjevic','Karađorđević'],'Đorđe Petrović poznat je kao Karađorđe.','https://www.istorijskabiblioteka.com/','Potrebna je dodatna provera primarnog izvora pre šire objave','draft'),
('Kako se zove škola čarobnjaštva koju pohađa Hari Poter?','Pop kultura',1,1,array['Hogvorts','Hogwarts'],'Hogvorts je škola iz serijala o Hariju Poteru.','https://www.wizardingworld.com/','Zvanični Wizarding World sajt','approved'),
('Koji instrument ima crno-bele dirke?','Opšta kultura',1,1,array['Klavir','Pijanino'],'Klavir je instrument sa klavijaturom.','https://www.britannica.com/art/piano','Encyclopaedia Britannica','approved'),
('Koliko igrača jednog fudbalskog tima počinje utakmicu na terenu?','Sport',1,1,array['11','Jedanaest'],'Standardni tim počinje sa jedanaest igrača.','https://www.theifab.com/laws/latest/the-players/','IFAB — Law 3: The Players','approved')
on conflict do nothing;
