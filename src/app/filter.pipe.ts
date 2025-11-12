import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filterUsers'
})
export class FilterUsersPipe implements PipeTransform {

  transform(users: any[], searchQuery: string, emailQuery: string, walletQuery: string): any[] {
    if (!users) return [];
    
    return users.filter(user => {
      const matchesName = user.username.toLowerCase().includes(searchQuery.toLowerCase()) || !searchQuery;
      const matchesEmail = user.email.toLowerCase().includes(emailQuery.toLowerCase()) || !emailQuery;
      const matchesWallet = user.wallet_metamask_bsc || !walletQuery;

      return matchesName && matchesEmail && matchesWallet;
    });
  }

}
