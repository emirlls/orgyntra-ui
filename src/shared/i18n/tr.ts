export const tr = {
  common: { cancel: 'Vazgeç', close: 'Kapat', save: 'Kaydet', saved: 'Kaydedildi', loading: 'Yükleniyor', none: 'Yok', all: 'Tümü', edit: 'Düzenle', delete: 'Sil', rename: 'Yeniden adlandır', name: 'Ad' },
  nav: {
    label: 'Ana menü', skip: 'İçeriğe geç', openMenu: 'Menüyü aç', closeMenu: 'Menüyü kapat', switchCompany: 'Şirket değiştir', signOut: 'Çıkış yap',
    home: 'Ana sayfa', members: 'Üyeler', teams: 'Takımlar', departments: 'Departmanlar', company: 'Şirket',
  },
  roles: { CompanyAdmin: 'Şirket yöneticisi', PeopleOps: 'İnsan kaynakları', ReportViewer: 'Rapor okuyucu', Employee: 'Çalışan' },
  roleHints: {
    CompanyAdmin: 'Üyeleri, takımları ve değerlendirmeleri yönetir, raporları görür.',
    PeopleOps: 'Değerlendirmeleri yönetir, raporları görür.',
    ReportViewer: 'Yalnızca yayınlanmış raporları görür.',
    Employee: 'Kendine açık değerlendirmelere katılır.',
  },
  auth: {
    panelTitle: 'Tek parça bir şey söylemez. Desen birlikte görünür.',
    panelText: 'Orgyntra çalışanların görüşlerini isim göstermeden toplar ve şirkete yalnızca bütünü gösterir.',
    email: 'E-posta', password: 'Parola', newPassword: 'Parola belirleyin', passwordHint: 'En az 10 karakter, bir küçük harf ve bir rakam.', name: 'Ad', surname: 'Soyad', companyName: 'Şirket adı',
    loginTitle: 'Giriş yapın', login: 'Giriş yap', wrong: 'E-posta veya parola hatalı. Üst üste yanlış denemede hesap kısa süre kilitlenir.',
    noCompany: 'Şirketiniz henüz Orgyntra’da değil mi?', openCompany: 'Şirket açın', haveAccount: 'Hesabınız var mı?',
    signUpTitle: 'Şirketinizi açın', signUpText: 'Şirketin ilk yöneticisi siz olursunuz. Ekibinizi sonra davet edersiniz.', signUp: 'Şirketi aç', closed: 'Yeni şirket kaydı şu anda kapalı.',
  },
  invite: {
    title: '{{company}} sizi davet ediyor', newText: '{{email}} adresiyle hesabınızı açın. Parolanızı yalnızca siz bilirsiniz.', existingText: '{{email}} adresiyle bir hesabınız var. Katılmak için giriş yapın.',
    readyText: '{{email}} hesabınızla katılabilirsiniz.', otherText: 'Bu davet {{email}} için. Şu anda {{current}} ile giriş yapmışsınız.',
    signUp: 'Hesap aç ve katıl', login: 'Giriş yap ve katıl', join: 'Katıl', switch: 'Çıkış yap', joined: 'Şirkete katıldınız',
    invalidTitle: 'Davet bağlantısı eksik', invalidText: 'Bağlantının tamamını kopyaladığınızdan emin olun veya yöneticinizden yeni bir bağlantı isteyin.', failedTitle: 'Davet açılamadı', goLogin: 'Giriş sayfasına git',
  },
  home: {
    hello: 'Merhaba {{name}}', emptyTitle: 'Açık değerlendirme yok', emptyText: 'Şirketiniz sizi bir değerlendirmeye davet ettiğinde burada görünür.',
    setupTitle: 'Şirketinizi hazırlayın', setupText: 'Değerlendirme göndermeden önce kimlerin katılacağını belirleyin.',
    departments: 'Departmanları ekleyin', departmentsText: 'Raporlardaki kırılım departmanlara göredir.', teams: 'Takım kurun', teamsText: 'Bir takımı değerlendirmeye tek seferde davet edebilirsiniz.', members: 'Çalışanları davet edin', membersText: 'Her kişi kendi bağlantısıyla katılır ve parolasını kendisi belirler.', done: 'Tamamlandı',
  },
  members: {
    title: 'Üyeler', text: 'Şirketinizdeki kişiler, rolleri ve takımları.', invite: 'Kişi davet et', search: 'Ad veya e-posta ara', department: 'Departman', team: 'Takım', role: 'Rol', allDepartments: 'Tüm departmanlar', allTeams: 'Tüm takımlar', noDepartment: 'Departman yok', noTeam: 'Takım yok',
    count_one: '{{count}} üye', count_other: '{{count}} üye', noneTitle: 'Eşleşen üye yok', noneText: 'Aramayı veya filtreleri değiştirin.', more: 'Daha fazla göster', editOf: '{{name}} üyesini düzenle',
    editTitle: 'Üyeyi düzenle', remove: 'Şirketten çıkar', removeTitle: '{{name}} şirketten çıkarılsın mı?', removeText: 'Erişimi hemen kesilir ve takımlarından çıkar. Gerekirse yeniden davet edebilirsiniz.', removed: 'Üye çıkarıldı',
  },
  invitations: {
    title: 'Bekleyen davetler', formTitle: 'Kişi davet et', formText: 'Kişiye özel, 7 gün geçerli ve tek kullanımlık bir bağlantı oluşur.', create: 'Bağlantı oluştur', linkTitle: 'Davet bağlantısı hazır', linkText: 'Bağlantıyı {{email}} adresine siz iletin. Güvenlik için yalnızca şimdi gösterilir; kaybolursa yenileyebilirsiniz.', link: 'Bağlantı', copy: 'Bağlantıyı kopyala', copied: 'Bağlantı kopyalandı', copyFailed: 'Kopyalanamadı. Bağlantıyı seçip kopyalayın.', another: 'Başka birini davet et', done: 'Bitti',
    expires: '{{date}} tarihine kadar geçerli', expired: 'Süresi doldu', renew: 'Bağlantıyı yenile', cancel: 'Daveti iptal et', cancelled: 'Davet iptal edildi',
  },
  teams: {
    title: 'Takımlar', text: 'Bir takımı değerlendirmeye bütün olarak davet edebilirsiniz. Bir kişi birden çok takımda olabilir.', create: 'Takım kur', createTitle: 'Takım kur', renameTitle: 'Takımı yeniden adlandır', emptyTitle: 'Henüz takım yok', emptyText: 'Birlikte çalışan kişileri bir takımda toplayın.', chooseTitle: 'Bir takım seçin', chooseText: 'Üyelerini görmek için listeden bir takım seçin.', missing: 'Bu takım artık yok',
    addMembers: 'Kişi ekle', addTitle: '{{team}} takımına ekle', add_one: '{{count}} kişiyi ekle', add_other: '{{count}} kişiyi ekle', addNone: 'Kişi seçin', added: 'Takıma eklendi', nobodyTitle: 'Takımda kimse yok', nobodyText: 'Şirket üyelerinden seçerek ekleyin.', remove: 'Takımdan çıkar', removeOf: '{{name}} kişisini takımdan çıkar', removed: 'Takımdan çıkarıldı', noMatch: 'Eklenebilecek kişi bulunamadı.',
    deleteTitle: '{{name}} silinsin mi?', deleteText: 'Üyeleri şirkette kalır.', deleted: 'Takım silindi',
  },
  departments: {
    title: 'Departmanlar', text: 'Her üye en çok bir departmandadır. Raporlardaki kırılım bunlara göre yapılır.', create: 'Departman ekle', createTitle: 'Departman ekle', renameTitle: 'Departmanı yeniden adlandır', emptyTitle: 'Henüz departman yok', emptyText: 'Raporlarda kırılım görmek için departmanlarınızı ekleyin.', deleteTitle: '{{name}} silinsin mi?', deleteText: 'Üyeleri şirkette kalır ve departmansız görünür.', deleted: 'Departman silindi', renameOf: '{{name}} departmanını yeniden adlandır', deleteOf: '{{name}} departmanını sil',
  },
  company: { title: 'Şirket', text: 'Bu ad davetlerde ve değerlendirmelerde görünür.' },
  noCompany: { title: 'Bir şirkete üye değilsiniz', text: 'Yöneticinizden {{email}} adresine davet bağlantısı isteyin.', platformTitle: 'Platform yöneticisi hesabı', platformText: 'Bu hesap şirketlerin içine giremez. Platform ekranları hazırlanıyor.' },
  notFound: { title: 'Bu sayfa yok', text: 'Adres değişmiş veya yanlış yazılmış olabilir.', home: 'Ana sayfaya git' },
  validation: { required: 'Bu alanı doldurun.', email: 'Geçerli bir e-posta yazın.', password: 'En az 10 karakter, bir küçük harf ve bir rakam kullanın.', companyName: 'En az 2 karakter yazın.' },
  errors: {
    loadTitle: 'Yüklenemedi', retry: 'Yeniden dene', offline: 'Sunucuya ulaşılamıyor. Bağlantınızı kontrol edip yeniden deneyin.', unexpected: 'İşlem tamamlanamadı. Biraz sonra yeniden deneyin.', gone: 'Bu kayıt artık yok. Sayfayı yenileyin.', conflict: 'Bu kayıt az önce değişti. Sayfayı yenileyip yeniden deneyin.', tooMany: 'Çok fazla deneme yapıldı. Biraz bekleyip yeniden deneyin.',
    forbiddenTitle: 'Bu sayfaya erişiminiz yok', forbiddenText: 'Bu işlem için yetkiniz yok. Gerekiyorsa şirket yöneticinize başvurun.', pageTitle: 'Sayfa açılamadı', pageText: 'Beklenmeyen bir hata oluştu. Sayfayı yenileyin.', reload: 'Sayfayı yenile',
  },
};
