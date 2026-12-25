using System;
using System.Diagnostics;
using System.IO;
using System.Net.Http;
using System.Reflection;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;

internal sealed class UpdateInstaller {
    internal readonly string Url;
    internal readonly string Digest;
    internal readonly Version Version;
    internal readonly long Size;

    internal UpdateInstaller(string url,string digest,Version version,long size){
        Url=url; Digest=digest; Version=version; Size=size;
    }

    internal static string Hash(string path){
        using(var stream=File.OpenRead(path))
        using(var sha=SHA256.Create())
            return BitConverter.ToString(sha.ComputeHash(stream)).Replace("-","").ToLowerInvariant();
    }

    internal static void Verify(string path,string digest,Version expected,AssemblyName installed){
        if(!Regex.IsMatch(digest??"",@"^[a-fA-F0-9]{64}$")||
            !String.Equals(Hash(path),digest,StringComparison.OrdinalIgnoreCase))
            throw new InvalidDataException("Контрольная сумма файла не совпадает.");
        var candidate=AssemblyName.GetAssemblyName(path);
        if(candidate.Name!=installed.Name||candidate.Version!=expected||candidate.Version<=installed.Version)
            throw new InvalidDataException("Файл обновления не соответствует версии игры.");
    }

    internal async Task<string> Download(string target,Action<int> progress){
        string folder=Path.Combine(Path.GetDirectoryName(target),".polar-update-"+Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(folder);
        string staged=Path.Combine(folder,"PolarStation.new.exe");
        try{
            using(var client=new HttpClient())
            using(var timeout=new CancellationTokenSource(TimeSpan.FromMinutes(3))){
                client.Timeout=TimeSpan.FromMinutes(3);
                client.DefaultRequestHeaders.UserAgent.ParseAdd("PolarStation/Updater");
                using(var response=await client.GetAsync(Url,HttpCompletionOption.ResponseHeadersRead,timeout.Token)){
                    response.EnsureSuccessStatusCode();
                    var length=response.Content.Headers.ContentLength;
                    if(length.HasValue&&length.Value!=Size)throw new InvalidDataException("Размер файла обновления не совпадает.");
                    using(var input=await response.Content.ReadAsStreamAsync())
                    using(var output=new FileStream(staged,FileMode.CreateNew,FileAccess.Write,FileShare.None,65536,true)){
                        var buffer=new byte[65536];
                        long total=0;
                        int count,last=-1;
                        while((count=await input.ReadAsync(buffer,0,buffer.Length,timeout.Token))!=0){
                            total+=count;
                            if(total>Size)throw new InvalidDataException("Размер файла обновления превышен.");
                            await output.WriteAsync(buffer,0,count,timeout.Token);
                            int percent=(int)(total*100/Size);
                            if(percent!=last){last=percent;progress(percent);}
                        }
                        if(total!=Size)throw new InvalidDataException("Загрузка файла не завершена.");
                    }
                }
            }
            Verify(staged,Digest,Version,AssemblyName.GetAssemblyName(target));
            string helper=Path.Combine(folder,"ApplyUpdate.exe");
            File.Copy(target,helper);
            return helper;
        }catch{
            TryRemoveFolder(folder);
            throw;
        }
    }

    internal void StartHelper(string helper,string target){
        var arguments="--apply-update "+Process.GetCurrentProcess().Id+" "+Quote(target)+" "+Digest+" "+Version;
        Process.Start(new ProcessStartInfo(helper,arguments){
            UseShellExecute=false,CreateNoWindow=true,WorkingDirectory=Path.GetDirectoryName(target)
        });
    }

    static string Quote(string value){return "\""+value+"\"";}

    internal static bool IsUpdateFolder(string folder,string target){
        return folder!=null&&target!=null&&
            Regex.IsMatch(Path.GetFileName(folder),@"^\.polar-update-[a-fA-F0-9]{32}$")&&
            String.Equals(Path.GetDirectoryName(folder),Path.GetDirectoryName(target),StringComparison.OrdinalIgnoreCase);
    }

    internal static void TryRemoveFolder(string folder){
        try{
            foreach(var name in new[]{"PolarStation.new.exe","PolarStation.previous.exe","ApplyUpdate.exe"}){
                var path=Path.Combine(folder,name);
                if(File.Exists(path))File.Delete(path);
            }
            if(Directory.Exists(folder))Directory.Delete(folder,false);
        }catch(IOException){}catch(UnauthorizedAccessException){}
    }

    internal static void CleanupAfterStartup(string[] args){
        if(args.Length!=3||args[1]!="--updated-from")return;
        var folder=Path.GetFullPath(args[2]);
        var target=Path.GetFullPath(Application.ExecutablePath);
        if(!IsUpdateFolder(folder,target))return;
        Task.Run(()=>{
            for(int i=0;i<20&&Directory.Exists(folder);i++){
                TryRemoveFolder(folder);
                if(Directory.Exists(folder))Thread.Sleep(250);
            }
        });
    }

    internal static void Apply(string[] args){
        string target=null,folder=Path.GetDirectoryName(Application.ExecutablePath);
        string staged=Path.Combine(folder,"PolarStation.new.exe");
        string backup=Path.Combine(folder,"PolarStation.previous.exe");
        bool replaced=false,parentExited=false;
        try{
            if(args.Length!=6)throw new InvalidDataException("Неверные параметры обновления.");
            target=Path.GetFullPath(args[3]);
            if(!IsUpdateFolder(folder,target)||!File.Exists(target))
                throw new InvalidDataException("Путь к игре не совпадает.");
            int parentId=int.Parse(args[2]);
            Version expected=Version.Parse(args[5]);
            Verify(staged,args[4],expected,AssemblyName.GetAssemblyName(target));
            Process parent=null;
            try{parent=Process.GetProcessById(parentId);}catch(ArgumentException){}
            using(parent){
                if(parent!=null&&!parent.WaitForExit(30000))throw new IOException("Игра не закрылась вовремя.");
            }
            parentExited=true;
            for(int attempt=0;;attempt++){
                try{File.Replace(staged,target,backup);replaced=true;break;}
                catch(IOException){if(attempt==9)throw;Thread.Sleep(250);}
            }
            Process.Start(new ProcessStartInfo(target,"--updated-from "+Quote(folder)){
                UseShellExecute=true,WorkingDirectory=Path.GetDirectoryName(target)
            });
        }catch(Exception ex){
            if(replaced){
                try{File.Replace(backup,target,null);replaced=false;}catch{}
            }
            if(parentExited&&!replaced&&target!=null&&File.Exists(target)){
                try{Process.Start(new ProcessStartInfo(target){UseShellExecute=true,WorkingDirectory=Path.GetDirectoryName(target)});}catch{}
            }
            MessageBox.Show("Не удалось установить обновление. "+ex.Message+
                "\nПри необходимости предыдущая версия находится в папке: "+folder,"Полярная станция Пушина");
        }
    }
}
