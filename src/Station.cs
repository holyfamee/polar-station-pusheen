using System;
using System.IO;
using System.Net;
using System.Text;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: System.Reflection.AssemblyTitle("Полярная станция Пушина")]
[assembly: System.Reflection.AssemblyProduct("Полярная станция Пушина")]
[assembly: System.Reflection.AssemblyVersion("0.1.2.0")]
[assembly: System.Reflection.AssemblyFileVersion("0.1.2.0")]
[assembly: System.Reflection.AssemblyInformationalVersion("0.1.2 release")]
static class Program {
#if SELFTEST
    internal static readonly bool Testing=Array.IndexOf(Environment.GetCommandLineArgs(),"--test")>=0;
#else
    internal const bool Testing=false;
#endif
    internal static string Profile;
    static byte[] Resource(string name){
        using(var input=typeof(Program).Assembly.GetManifestResourceStream(name))
        using(var data=new MemoryStream()){
            input.CopyTo(data);
            return data.ToArray();
        }
    }
    [STAThread] static void Main(){
        Application.EnableVisualStyles();
        ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;
        var args=Environment.GetCommandLineArgs();
        if(args.Length>1&&args[1]=="--apply-update"){
            UpdateInstaller.Apply(args);
            return;
        }
        AppDomain.CurrentDomain.AssemblyResolve+=(sender,e)=>{
            var name=new System.Reflection.AssemblyName(e.Name).Name;
            if(name!="Microsoft.Web.WebView2.Core" && name!="Microsoft.Web.WebView2.WinForms")return null;
            return System.Reflection.Assembly.Load(Resource(name+".dll"));
        };
        try {
#if SELFTEST
            if(Testing) Profile=Path.GetFullPath("test-profile");
            else
#endif
            Profile=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"PolarStation");
            bool first;
            using(var mutex=new System.Threading.Mutex(true,"Local\\PolarStation_Exam_"+(Testing?"Test":"")+Environment.UserName,out first)){
                if(!first){MessageBox.Show("Станция уже открыта.","Полярная станция Пушина");return;}
                string folder=Path.Combine(Profile,"WebView2-x64");
                Directory.CreateDirectory(folder);
                var loader=Path.Combine(folder,"WebView2Loader.dll");
                var bytes=Resource("WebView2Loader.dll");
                if(!File.Exists(loader)||!System.Linq.Enumerable.SequenceEqual(File.ReadAllBytes(loader),bytes)){
                    File.WriteAllBytes(loader+".new",bytes);
                    if(File.Exists(loader))File.Replace(loader+".new",loader,null);
                    else File.Move(loader+".new",loader);
                }
                Run(folder);
            }
        } catch(Exception ex){
#if SELFTEST
            if(Testing)File.WriteAllText("result.tmp",ex.ToString());
            else
#endif
            MessageBox.Show("Не удалось запустить станцию. "+ex.Message,"Полярная станция Пушина");
        }
    }
    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    static void Run(string folder){
        CoreWebView2Environment.SetLoaderDllFolderPath(folder);
        Application.Run(new Station());
    }
}
class Station : Form {
    const string ReleaseRepository="https://github.com/holyfamee/polar-station-pusheen";
    const string ReleasesApi="https://api.github.com/repos/holyfamee/polar-station-pusheen/releases/latest";
    string updateUrl;
    UpdateInstaller nextUpdate;
    bool checkingUpdate,installingUpdate,cleanedUpdate;
    readonly WebView2 view = new WebView2 { Dock=DockStyle.Fill };
#if SELFTEST
    readonly bool test=Program.Testing;
#endif
    string file;
    protected override async void OnLoad(EventArgs args){
        base.OnLoad(args);
        Text="Полярная станция Пушина";
        Icon=System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        Width=1120; Height=795; MinimumSize=new System.Drawing.Size(820,580);
#if SELFTEST
        if(test && Array.IndexOf(Environment.GetCommandLineArgs(),"--small")>=0)Size=MinimumSize;
#endif
        CenterToScreen();
        try {
            string dir=Program.Profile;
            Directory.CreateDirectory(dir);
            file=Path.Combine(dir,"progress.json");
            Controls.Add(view);
            await view.EnsureCoreWebView2Async(await CoreWebView2Environment.CreateAsync(null,Path.Combine(dir,"Edge"),new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required")));
            var core=view.CoreWebView2;
            core.AddWebResourceRequestedFilter("https://polar.invalid/*",CoreWebView2WebResourceContext.All);
            core.WebResourceRequested+=(s,e)=>{
                var name=new Uri(e.Request.Uri).AbsolutePath.TrimStart('/');
                if(name=="space.mp3" || name=="ambient.wav" || name=="meow.wav" || name=="purr.wav" || name=="snow.wav" || name=="beep.wav" || name=="facade.svg")
                    e.Response=core.Environment.CreateWebResourceResponse(typeof(Station).Assembly.GetManifestResourceStream(name),200,"OK",
                        "Content-Type: "+(name=="facade.svg"?"image/svg+xml":name=="space.mp3"?"audio/mpeg":"audio/wav")+"\r\nAccess-Control-Allow-Origin: *");
            };
            core.Settings.AreDevToolsEnabled=false;
            core.Settings.IsZoomControlEnabled=false;
            core.Settings.IsPinchZoomEnabled=false;
            view.ZoomFactor=1;
            core.Settings.AreDefaultContextMenusEnabled=false;
            core.NavigationStarting+=(s,e)=>{if(e.Uri!="about:blank" && !e.Uri.StartsWith("data:text/html")) e.Cancel=true;};
            core.NewWindowRequested+=(s,e)=>{e.Handled=true;};
            core.WebMessageReceived+=Receive;
            using(var reader=new StreamReader(typeof(Station).Assembly.GetManifestResourceStream("ui")))
                view.NavigateToString(reader.ReadToEnd());
        } catch(Exception ex){Fail(ex);}
    }
    void Fail(Exception ex){
#if SELFTEST
        if(test) File.WriteAllText("result.tmp",ex.ToString());
        else
#endif
        MessageBox.Show("Не удалось запустить станцию или открыть прогресс. "+ex.Message,Text);
        Close();
    }
    void Send(string msg){ if(!IsDisposed) view.CoreWebView2.PostWebMessageAsString(msg); }
    internal static string AvailableUpdate(string json, Version installed){
        var release=new JavaScriptSerializer().Deserialize<System.Collections.Generic.Dictionary<string,object>>(json);
        object rawTag,rawAssets;
        if(!release.TryGetValue("tag_name",out rawTag)||!release.TryGetValue("assets",out rawAssets))return null;
        string tag=rawTag as string;
        if(tag==null||!Regex.IsMatch(tag,@"^v?\d+\.\d+\.\d+(?:\.\d+)?$"))return null;
        Version published;
        if(!Version.TryParse(tag.TrimStart('v'),out published))return null;
        if(published.Revision<0)published=new Version(published.Major,published.Minor,published.Build,0);
        if(published<=installed)return null;
        var assets=rawAssets as System.Collections.IEnumerable;
        if(assets==null)return ReleaseRepository+"/releases/tag/"+tag;
        var expected=ReleaseRepository+"/releases/download/"+tag+"/PolarStation.exe";
        foreach(var entry in assets){
            var asset=entry as System.Collections.Generic.Dictionary<string,object>;
            object name,url;
            if(asset!=null&&asset.TryGetValue("name",out name)&&asset.TryGetValue("browser_download_url",out url)
                && "PolarStation.exe".Equals(name)&&expected.Equals(url))return expected;
        }
        return ReleaseRepository+"/releases/tag/"+tag;
    }
    internal static UpdateInstaller ReadInstaller(string json,Version installed){
        var url=AvailableUpdate(json,installed);
        if(url==null||!url.EndsWith("/PolarStation.exe",StringComparison.Ordinal))return null;
        var release=new JavaScriptSerializer().Deserialize<System.Collections.Generic.Dictionary<string,object>>(json);
        var version=Version.Parse(((string)release["tag_name"]).TrimStart('v'));
        if(version.Revision<0)version=new Version(version.Major,version.Minor,version.Build,0);
        foreach(var entry in (System.Collections.IEnumerable)release["assets"]){
            var asset=entry as System.Collections.Generic.Dictionary<string,object>;
            object rawUrl,rawDigest,rawSize;
            if(asset==null||!asset.TryGetValue("browser_download_url",out rawUrl)||!url.Equals(rawUrl)||
                !asset.TryGetValue("digest",out rawDigest)||!asset.TryGetValue("size",out rawSize))continue;
            var digest=rawDigest as string;
            long size;
            if(digest!=null&&Regex.IsMatch(digest,@"^sha256:[a-fA-F0-9]{64}$")&&
                long.TryParse(Convert.ToString(rawSize),out size)&&size>0&&size<=200L*1024*1024)
                return new UpdateInstaller(url,digest.Substring(7),version,size);
        }
        return null;
    }
    async System.Threading.Tasks.Task CheckUpdate(){
        if(checkingUpdate||installingUpdate)return;
        checkingUpdate=true;
        try{
            using(var client=new System.Net.Http.HttpClient()){
                client.Timeout=TimeSpan.FromSeconds(12);
                client.DefaultRequestHeaders.UserAgent.ParseAdd("PolarStation/0.1.2");
                client.DefaultRequestHeaders.Accept.ParseAdd("application/vnd.github+json");
                var json=await client.GetStringAsync(ReleasesApi);
                updateUrl=AvailableUpdate(json,typeof(Station).Assembly.GetName().Version);
                nextUpdate=ReadInstaller(json,typeof(Station).Assembly.GetName().Version);
            }
        }catch{updateUrl=null;nextUpdate=null;}
        finally{checkingUpdate=false;}
        if(!IsDisposed)Send(updateUrl==null?"update-none":"update-available");
    }
    async System.Threading.Tasks.Task InstallUpdate(){
        if(installingUpdate)return;
        if(nextUpdate==null){
            Send("update-error:Не удалось получить проверяемый файл обновления. Попробуйте позже или скачайте новую версию на GitHub.");
            return;
        }
        installingUpdate=true;
        var update=nextUpdate;
        string helper=null;
        try{
            var target=Path.GetFullPath(Application.ExecutablePath);
            Send("update-progress:0");
            helper=await update.Download(target,p=>{if(!IsDisposed)Send("update-progress:"+p);});
            if(IsDisposed){UpdateInstaller.TryRemoveFolder(Path.GetDirectoryName(helper));return;}
            Send("update-installing");
            update.StartHelper(helper,target);
            Close();
        }catch(Exception ex){
            if(helper!=null)UpdateInstaller.TryRemoveFolder(Path.GetDirectoryName(helper));
            if(!IsDisposed)Send("update-error:Не удалось обновить игру. "+ex.Message);
        }finally{installingUpdate=false;}
    }
#if SELFTEST
    static void TestUpdate(){
        var installed=new Version(0,1,2,0);
        foreach(var tag in new[]{"v0.1.0","v0.1.1","v0.1.2","v0.1.3","v0.1.4","v0.1.5","v0.2.0","v1.0.0-rc1"}){
            var url=ReleaseRepository+"/releases/download/"+tag+"/PolarStation.exe";
            var json="{\"tag_name\":\""+tag+"\",\"assets\":[{\"name\":\"PolarStation.exe\",\"browser_download_url\":\""+url+"\"}]}";
            bool expected=tag=="v0.1.3"||tag=="v0.1.4"||tag=="v0.1.5"||tag=="v0.2.0";
            if((AvailableUpdate(json,installed)!=null)!=expected)throw new InvalidOperationException("Update comparison: "+tag);
        }
        var digest=new string('a',64);
        var installJson="{\"tag_name\":\"v0.1.5\",\"assets\":[{\"name\":\"PolarStation.exe\",\"browser_download_url\":\""+ReleaseRepository+"/releases/download/v0.1.5/PolarStation.exe\",\"digest\":\"sha256:"+digest+"\",\"size\":12345}]}";
        var install=ReadInstaller(installJson,installed);
        if(install==null||install.Digest!=digest||install.Size!=12345||install.Version!=new Version(0,1,5,0))throw new InvalidOperationException("Update package metadata");
        if(ReadInstaller(installJson.Replace("sha256:"+digest,"invalid"),installed)!=null)throw new InvalidOperationException("Unverified update");
    }
#endif
    async void Receive(object sender, CoreWebView2WebMessageReceivedEventArgs e){
        string m=e.TryGetWebMessageAsString();
        try{
            if(m=="start"){
#if SELFTEST
                if(test)TestUpdate();
#endif
#if SELFTEST
                Send(test?(File.Exists(file)?"resume"+File.ReadAllText(file):"test"):("init"+(File.Exists(file)?File.ReadAllText(file):"")));
            } else if(test && Regex.IsMatch(m,@"^layout(0|1|2|3)$")){
                var sizes=new[]{new System.Drawing.Size(804,541),new System.Drawing.Size(804,804),new System.Drawing.Size(804,1240),new System.Drawing.Size(1860,541)};
                ClientSize=sizes[m[6]-'0'];
                Send("captured");
            } else if(test && Regex.IsMatch(m,@"^shot([1-9]|layout[0-3])$")){
                using(var output=File.Create("flat-"+m+".png"))
                    await view.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,output);
                Send("captured");
#else
                Send("init"+(File.Exists(file)?File.ReadAllText(file):""));
#endif
            } else if(m=="check-update"){
                if(!Program.Testing)await CheckUpdate();
            } else if(m=="open-update"){
                if(updateUrl!=null)await InstallUpdate();
                else Send("update-error:Новая версия пока недоступна. Попробуйте позже.");
            } else if(m=="update-download-page"){
                if(updateUrl!=null)System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(updateUrl){UseShellExecute=true});
            } else if(m.StartsWith("save")){
                File.WriteAllText(file+".new",m.Substring(4));
                if(File.Exists(file)) File.Replace(file+".new",file,null);
                else File.Move(file+".new",file);
                Send("saved");
                if(!cleanedUpdate){cleanedUpdate=true;UpdateInstaller.CleanupAfterStartup(Environment.GetCommandLineArgs());}
#if SELFTEST
            } else if(test && m.StartsWith("result")){
                File.WriteAllText("result.tmp",m); Close();
#endif
            } else if(m.StartsWith("https://")){
                var url=new Uri(m);
                if(Regex.IsMatch(m,@"^https://math\.uchicago\.edu/~eskin/math203/Analiz%201%20\(2012\)\.pdf#page=([1-9]\d?|[1-6]\d\d|70\d|71[01])$") || Regex.IsMatch(m,@"^https://ikfia\.ysn\.ru/wp-content/uploads/2018/01/Demidovich1997ru\.pdf#page=([1-9]\d?|[1-5]\d\d|6[01]\d|62[0-4])$") || url.Host=="sdamgia.ru" || url.Host.EndsWith(".sdamgia.ru"))
                    System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(url.AbsoluteUri){UseShellExecute=true});
             } else if(Regex.IsMatch(m,@"^(inf|math)/(prob_catalog|task/\d+/\d+)$")){
                var parts=m.Split('/');
                var site="https://"+parts[0]+"-ege.sdamgia.ru";
                bool catalog=parts[1]=="prob_catalog";
                int offset=catalog?0:int.Parse(parts[3])-1;
                string path=catalog?"/prob_catalog":"/test?filter=all&category_id="+parts[2]+"&page="+(offset/5+1);
                using(var client=new System.Net.Http.HttpClient()){
                    client.Timeout=TimeSpan.FromSeconds(25);
                    client.DefaultRequestHeaders.UserAgent.ParseAdd("Mozilla/5.0 (Windows NT 10.0; Win64; x64) PolarStation/0.1.2");
                    var html=Encoding.UTF8.GetString(await client.GetByteArrayAsync(site+path));
                    if(!catalog){
                        // The site groups five problems per response. Only expose the selected one to WebView.
                        const string marker="<div class=\"problem_container\"";
                        int start=-1;
                        for(int i=0;i<=offset%5;i++){
                            start=html.IndexOf(marker,start+1,StringComparison.Ordinal);
                            if(start<0)break;
                        }
                        if(start<0){Send("error");return;}
                        int end=html.IndexOf(marker,start+1,StringComparison.Ordinal);
                        html=end<0?html.Substring(start):html.Substring(start,end-start);
                    }
                    Send("html"+html);
                }
            }
        }catch(Exception ex){
            if(m=="start" || Program.Testing) Fail(ex);
            else Send(m.StartsWith("save")?"disk":m.StartsWith("https")||m=="open-update"?"link":"error");
        }
    }
}
