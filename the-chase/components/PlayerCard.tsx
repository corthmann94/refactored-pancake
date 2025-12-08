import { Avatar, Card, CardContent, Typography } from '@mui/material';
import Stack from '@mui/material/Stack';
import { Player, playerTypeDisplay } from '@/player/player';

export const PlayerCard = ({ player }: { player: Player }) => {
  console.log(`Player: ${player.type}`);

  return (
    <Card>
      <CardContent>
        <Stack direction={'row'} spacing={2} sx={{ alignItems: 'center' }}>
          <Avatar></Avatar>
          <Stack spacing={1}>
            <Typography variant={'body1'} sx={{ fontWeight: 'bold' }}>
              {player.name}
            </Typography>
            <Typography variant={'body2'} color="text.secondary">
              {player.type && playerTypeDisplay(player.type)}
            </Typography>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};
